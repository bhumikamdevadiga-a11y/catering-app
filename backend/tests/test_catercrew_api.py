"""CaterCrew backend API tests - auth + jobs flows."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://catering-hire.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

MGR_EMAIL = "manager@catercrew.app"
MGR_PASS = "catercrew123"
WRK_EMAIL = "worker@catercrew.app"
WRK_PASS = "catercrew123"


@pytest.fixture(scope="module")
def mgr_token():
    r = requests.post(f"{API}/auth/login", json={"email": MGR_EMAIL, "password": MGR_PASS}, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data and data["user"]["role"] == "manager"
    assert "_id" not in data["user"]
    return data["token"]


@pytest.fixture(scope="module")
def wrk_token():
    r = requests.post(f"{API}/auth/login", json={"email": WRK_EMAIL, "password": WRK_PASS}, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


# ---------- Auth ----------
def test_root():
    r = requests.get(f"{API}/", timeout=10)
    assert r.status_code == 200


def test_register_new_worker_and_me():
    email = f"TEST_w_{uuid.uuid4().hex[:8]}@example.com"
    r = requests.post(f"{API}/auth/register", json={
        "email": email, "password": "pass1234", "name": "TEST Worker",
        "phone": "+910000000000", "role": "worker"
    }, timeout=15)
    assert r.status_code == 200, r.text
    body = r.json()
    tok = body["token"]
    assert body["user"]["role"] == "worker"
    assert "_id" not in body["user"]
    # /me
    me = requests.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {tok}"}, timeout=10)
    assert me.status_code == 200
    assert me.json()["email"] == email.lower()


def test_register_duplicate_email():
    r = requests.post(f"{API}/auth/register", json={
        "email": MGR_EMAIL, "password": "catercrew123", "name": "X",
        "phone": "+910", "role": "manager"
    }, timeout=15)
    assert r.status_code == 400


def test_register_invalid_password():
    r = requests.post(f"{API}/auth/register", json={
        "email": f"TEST_{uuid.uuid4().hex[:6]}@example.com", "password": "123",
        "name": "X", "phone": "+910", "role": "worker"
    }, timeout=10)
    assert r.status_code == 422


def test_register_invalid_email():
    r = requests.post(f"{API}/auth/register", json={
        "email": "not-an-email", "password": "pass1234", "name": "X",
        "phone": "+910", "role": "worker"
    }, timeout=10)
    assert r.status_code == 422


def test_me_without_token():
    r = requests.get(f"{API}/auth/me", timeout=10)
    assert r.status_code == 401


def test_login_bad_password():
    r = requests.post(f"{API}/auth/login", json={"email": MGR_EMAIL, "password": "wrongpass"}, timeout=10)
    assert r.status_code == 401


# ---------- Jobs ----------
def test_create_job_as_manager_and_get(mgr_token):
    payload = {
        "title": "TEST Wedding Catering", "description": "TEST job",
        "event_date": "2026-02-14", "location_name": "Mumbai TEST",
        "latitude": 19.076, "longitude": 72.8777,
        "workers_needed": 5, "pay_per_worker": 1500.0
    }
    r = requests.post(f"{API}/jobs", json=payload,
                      headers={"Authorization": f"Bearer {mgr_token}"}, timeout=15)
    assert r.status_code == 200, r.text
    job = r.json()
    jid = job["id"]
    assert "_id" not in job
    assert job["manager_name"]
    # GET by id
    g = requests.get(f"{API}/jobs/{jid}",
                     headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10)
    assert g.status_code == 200
    assert g.json()["id"] == jid
    # Cleanup
    d = requests.delete(f"{API}/jobs/{jid}",
                        headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10)
    assert d.status_code == 200


def test_create_job_forbidden_for_worker(wrk_token):
    r = requests.post(f"{API}/jobs", json={
        "title": "x", "description": "y", "event_date": "2026-02-14",
        "location_name": "Z", "latitude": 19.0, "longitude": 72.0,
        "workers_needed": 1, "pay_per_worker": 100
    }, headers={"Authorization": f"Bearer {wrk_token}"}, timeout=10)
    assert r.status_code == 403


def test_nearby_jobs_sorted(wrk_token):
    r = requests.get(f"{API}/jobs/nearby?lat=19.076&lng=72.8777&radius_km=500",
                     headers={"Authorization": f"Bearer {wrk_token}"}, timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) >= 1, "Expected seeded jobs near Mumbai"
    for j in data:
        assert "distance_km" in j and j["distance_km"] is not None
        assert "_id" not in j
    distances = [j["distance_km"] for j in data]
    assert distances == sorted(distances), "Jobs should be sorted by distance ASC"


def test_nearby_jobs_requires_auth():
    r = requests.get(f"{API}/jobs/nearby?lat=19&lng=72", timeout=10)
    assert r.status_code == 401


def test_mine_returns_only_owner_jobs(mgr_token):
    r = requests.get(f"{API}/jobs/mine", headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10)
    assert r.status_code == 200
    jobs = r.json()
    assert isinstance(jobs, list)
    # Seeded manager should have 2 jobs
    me = requests.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10).json()
    for j in jobs:
        assert j["manager_id"] == me["id"]


def test_mine_forbidden_for_worker(wrk_token):
    r = requests.get(f"{API}/jobs/mine", headers={"Authorization": f"Bearer {wrk_token}"}, timeout=10)
    assert r.status_code == 403


def test_delete_job_forbidden_for_non_owner(mgr_token, wrk_token):
    # Create as manager
    payload = {
        "title": "TEST Delete", "description": "TEST",
        "event_date": "2026-03-01", "location_name": "Mumbai",
        "latitude": 19.076, "longitude": 72.8777,
        "workers_needed": 1, "pay_per_worker": 500
    }
    c = requests.post(f"{API}/jobs", json=payload,
                      headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10)
    assert c.status_code == 200
    jid = c.json()["id"]
    # Worker attempts delete -> 403
    d = requests.delete(f"{API}/jobs/{jid}",
                        headers={"Authorization": f"Bearer {wrk_token}"}, timeout=10)
    assert d.status_code == 403
    # Cleanup
    requests.delete(f"{API}/jobs/{jid}",
                    headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10)


def test_get_unknown_job(mgr_token):
    r = requests.get(f"{API}/jobs/does-not-exist",
                     headers={"Authorization": f"Bearer {mgr_token}"}, timeout=10)
    assert r.status_code == 404
