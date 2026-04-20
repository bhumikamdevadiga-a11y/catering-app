import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { MapPin, Calendar, Lock } from "lucide-react-native";
import { useAuth } from "../../src/lib/auth";
import { api, formatApiError } from "../../src/lib/api";
import { colors, radius } from "../../src/theme";

export default function PostJob() {
  const { user } = useAuth();
  const router = useRouter();

  if (user?.role !== "manager") {
    return (
      <SafeAreaView style={styles.root} edges={["top"]} testID="post-locked-screen">
        <View style={styles.lockedWrap}>
          <View style={styles.lockIcon}>
            <Lock size={28} color={colors.primary} strokeWidth={2.5} />
          </View>
          <Text style={styles.lockedTitle}>Posting is for Managers</Text>
          <Text style={styles.lockedSub}>
            Your account is set up as a Worker. Browse gigs on the Nearby tab, or sign up as a Manager to post jobs.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [workersNeeded, setWorkersNeeded] = useState("5");
  const [pay, setPay] = useState("800");
  const [eventDate, setEventDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d;
  });
  const [showPicker, setShowPicker] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const useMyLocation = async () => {
    setLocLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "We need location access to tag your event.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      try {
        const places = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        if (places[0]) {
          const p = places[0];
          const label = [p.name, p.city || p.subregion, p.region].filter(Boolean).join(", ");
          if (label) setLocationName(label);
        }
      } catch {}
    } catch (e: any) {
      Alert.alert("Location error", e?.message || "Could not fetch location");
    } finally {
      setLocLoading(false);
    }
  };

  const submit = async () => {
    if (!title.trim() || !description.trim() || !locationName.trim()) {
      Alert.alert("Missing info", "Please fill title, description and location.");
      return;
    }
    const wn = parseInt(workersNeeded, 10);
    const pp = parseFloat(pay);
    if (!wn || wn < 1) {
      Alert.alert("Invalid", "Workers needed must be at least 1");
      return;
    }
    if (isNaN(pp) || pp < 0) {
      Alert.alert("Invalid", "Pay per worker must be a valid number");
      return;
    }
    if (!coords) {
      Alert.alert("Pin location", "Please tap 'Use my current location' to pin the event.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/jobs", {
        title: title.trim(),
        description: description.trim(),
        event_date: eventDate.toISOString(),
        location_name: locationName.trim(),
        latitude: coords.lat,
        longitude: coords.lng,
        workers_needed: wn,
        pay_per_worker: pp,
      });
      Alert.alert("Posted!", "Your job is now visible to nearby workers.");
      // reset
      setTitle("");
      setDescription("");
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Failed to post", formatApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]} testID="post-screen">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.headline}>Post a new job</Text>
          <Text style={styles.sub}>Fill in the details so workers can reach you.</Text>

          <Field label="Event / job title">
            <TextInput
              testID="job-title-input"
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Wedding reception — servers needed"
              placeholderTextColor={colors.textMuted}
            />
          </Field>

          <Field label="Description">
            <TextInput
              testID="job-description-input"
              style={[styles.input, styles.textarea]}
              value={description}
              onChangeText={setDescription}
              placeholder="What will workers do? timings, dress code, etc."
              multiline
              placeholderTextColor={colors.textMuted}
            />
          </Field>

          <Field label="Event location">
            <TextInput
              testID="job-location-input"
              style={styles.input}
              value={locationName}
              onChangeText={setLocationName}
              placeholder="Venue / area name"
              placeholderTextColor={colors.textMuted}
            />
            <TouchableOpacity
              testID="use-current-location"
              style={styles.locBtn}
              onPress={useMyLocation}
              disabled={locLoading}
            >
              {locLoading ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  <MapPin size={16} color={colors.primary} strokeWidth={2.5} />
                  <Text style={styles.locBtnText}>
                    {coords ? "Location pinned ✓ — re-pin" : "Use my current location"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </Field>

          <Field label="Event date">
            <TouchableOpacity
              testID="date-picker-button"
              style={styles.dateBtn}
              onPress={() => setShowPicker(true)}
            >
              <Calendar size={18} color={colors.textPrimary} strokeWidth={2.5} />
              <Text style={styles.dateText}>
                {eventDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </Text>
            </TouchableOpacity>
            {showPicker && (
              <DateTimePicker
                value={eventDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                minimumDate={new Date()}
                onChange={(_, selected) => {
                  setShowPicker(Platform.OS === "ios");
                  if (selected) setEventDate(selected);
                }}
              />
            )}
          </Field>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Field label="Workers needed">
                <TextInput
                  testID="workers-needed-input"
                  style={styles.input}
                  value={workersNeeded}
                  onChangeText={setWorkersNeeded}
                  keyboardType="number-pad"
                  placeholderTextColor={colors.textMuted}
                />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Pay per worker (₹)">
                <TextInput
                  testID="pay-input"
                  style={styles.input}
                  value={pay}
                  onChangeText={setPay}
                  keyboardType="decimal-pad"
                  placeholderTextColor={colors.textMuted}
                />
              </Field>
            </View>
          </View>

          <TouchableOpacity
            testID="submit-job-button"
            style={[styles.primaryBtn, submitting && { opacity: 0.6 }]}
            onPress={submit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Post Job</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { padding: 24, paddingBottom: 48 },
  headline: { fontFamily: "Outfit_800ExtraBold", fontSize: 26, color: colors.textPrimary },
  sub: { fontFamily: "Manrope_500Medium", fontSize: 14, color: colors.textSecondary, marginBottom: 22, marginTop: 4 },
  field: { marginBottom: 16 },
  label: { fontFamily: "Manrope_600SemiBold", fontSize: 13, color: colors.textSecondary, marginBottom: 8, marginLeft: 4 },
  input: {
    minHeight: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontFamily: "Manrope_500Medium",
    fontSize: 16,
    color: colors.textPrimary,
  },
  textarea: { minHeight: 110, textAlignVertical: "top" },
  locBtn: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignSelf: "flex-start",
  },
  locBtnText: { fontFamily: "Outfit_700Bold", fontSize: 13, color: colors.primaryDark },
  dateBtn: {
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateText: { fontFamily: "Manrope_600SemiBold", fontSize: 16, color: colors.textPrimary },
  primaryBtn: {
    height: 58,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  primaryBtnText: { color: "#fff", fontFamily: "Outfit_700Bold", fontSize: 17 },

  // locked screen
  lockedWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  lockIcon: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  lockedTitle: { fontFamily: "Outfit_800ExtraBold", fontSize: 22, color: colors.textPrimary, marginBottom: 8, textAlign: "center" },
  lockedSub: { fontFamily: "Manrope_500Medium", fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 21 },
});
