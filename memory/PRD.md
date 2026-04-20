# CaterCrew — PRD

## Problem
Catering managers struggle to find reliable short-term workers for events. Workers lose out on gigs they could have picked up nearby because there's no simple directory showing where help is needed, how many hands, and what it pays.

## Target Users
1. **Catering Manager** — needs 3-20 workers for upcoming events (weddings, corporate, parties).
2. **Catering Worker** — available for shift-based catering gigs near their location.

## MVP (this release)
- Email + Password auth with role selection (Manager / Worker) using JWT + bcrypt (tokens in expo-secure-store on mobile).
- Manager can post a job: title, description, event date, pinned location (GPS), workers needed, pay per worker.
- Manager can see all their posted jobs and delete them.
- Worker sees nearby jobs sorted by distance (Haversine) with live location from device GPS.
- Worker taps a job → sees full details + can tap-to-call the manager directly (no in-app payments).
- Profile screen with role badge and logout.

## Out of scope (can be added later)
- In-app chat / applications.
- Worker profiles / skills / ratings.
- Stripe/Razorpay in-app payments.
- Push notifications.
- Search filters (pay, date range).

## Tech Stack
- **Mobile:** Expo SDK 54, Expo Router, react-native-safe-area-context, expo-location, expo-secure-store, lucide-react-native.
- **Backend:** FastAPI + Motor (MongoDB), bcrypt, PyJWT.
- **Data:** MongoDB with UUID `id` fields (not ObjectId); `_id` excluded from all responses.

## Smart Enhancement (post-MVP revenue lever)
Future: take a small **lead fee** (₹10-20) when a worker initiates a call to a manager. Managers get unlimited inbound; monetization happens on the worker side at "intent of contact". Alternative: featured/boosted job listings for managers (₹99/post).
