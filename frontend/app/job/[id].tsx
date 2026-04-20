import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  IndianRupee,
  Phone,
  Building2,
  Trash2,
} from "lucide-react-native";
import { api, formatApiError } from "../../src/lib/api";
import { useAuth } from "../../src/lib/auth";
import { Job } from "../../src/components/JobCard";
import { colors, radius } from "../../src/theme";

export default function JobDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<Job>(`/jobs/${id}`);
        setJob(data);
      } catch (e: any) {
        Alert.alert("Could not load job", formatApiError(e));
        router.back();
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const callManager = () => {
    if (!job) return;
    const phoneRaw = job.manager_phone.replace(/\s+/g, "");
    Linking.openURL(`tel:${phoneRaw}`).catch(() => Alert.alert("Could not open dialer"));
  };

  const deleteJob = () => {
    if (!job) return;
    Alert.alert("Delete this job?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/jobs/${job.id}`);
            router.back();
          } catch (e: any) {
            Alert.alert("Delete failed", formatApiError(e));
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center} edges={["top"]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }
  if (!job) return null;

  const isOwner = user?.id === job.manager_id;
  const eventDateLabel = new Date(job.event_date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <View style={styles.root} testID="job-details-screen">
      <SafeAreaView edges={["top"]} style={{ backgroundColor: colors.primaryLight }}>
        <View style={styles.heroPad}>
          <TouchableOpacity style={styles.back} onPress={() => router.back()} testID="job-back">
            <ArrowLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          {isOwner && (
            <TouchableOpacity style={styles.deleteBtn} onPress={deleteJob} testID="delete-job-button">
              <Trash2 size={18} color={colors.error} strokeWidth={2.5} />
            </TouchableOpacity>
          )}
        </View>
        <View style={{ paddingHorizontal: 24, paddingBottom: 28 }}>
          <View style={styles.priceTag}>
            <IndianRupee size={14} color="#fff" strokeWidth={3} />
            <Text style={styles.priceTagText}>{Math.round(job.pay_per_worker)} / worker</Text>
          </View>
          <Text style={styles.title}>{job.title}</Text>
          {job.manager_company ? <Text style={styles.company}>{job.manager_company}</Text> : null}
        </View>
      </SafeAreaView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 140 }}>
        <View style={styles.bentoRow}>
          <View style={[styles.bentoCard, { flex: 1 }]}>
            <Calendar size={18} color={colors.primary} strokeWidth={2.5} />
            <Text style={styles.bentoLabel}>EVENT DATE</Text>
            <Text style={styles.bentoValue}>{eventDateLabel}</Text>
          </View>
          <View style={[styles.bentoCard, { flex: 1 }]}>
            <Users size={18} color={colors.primary} strokeWidth={2.5} />
            <Text style={styles.bentoLabel}>WORKERS</Text>
            <Text style={styles.bentoValue}>
              {job.workers_needed} needed
            </Text>
          </View>
        </View>

        <View style={[styles.bentoCard, { marginTop: 12 }]}>
          <MapPin size={18} color={colors.primary} strokeWidth={2.5} />
          <Text style={styles.bentoLabel}>LOCATION</Text>
          <Text style={styles.bentoValue}>{job.location_name}</Text>
          {typeof job.distance_km === "number" ? (
            <Text style={styles.bentoSub}>{job.distance_km.toFixed(1)} km from you</Text>
          ) : null}
        </View>

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Job description</Text>
        </View>
        <View style={styles.plainCard}>
          <Text style={styles.body}>{job.description}</Text>
        </View>

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Manager</Text>
        </View>
        <View style={styles.plainCard}>
          <View style={styles.managerRow}>
            <View style={styles.managerAvatar}>
              <Text style={styles.managerInitials}>
                {job.manager_name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.managerName}>{job.manager_name}</Text>
              {job.manager_company ? (
                <View style={styles.managerMetaRow}>
                  <Building2 size={13} color={colors.textSecondary} strokeWidth={2.5} />
                  <Text style={styles.managerMeta}>{job.manager_company}</Text>
                </View>
              ) : null}
              <View style={styles.managerMetaRow}>
                <Phone size={13} color={colors.textSecondary} strokeWidth={2.5} />
                <Text style={styles.managerMeta}>{job.manager_phone}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {!isOwner && (
        <SafeAreaView edges={["bottom"]} style={styles.ctaWrap}>
          <TouchableOpacity
            testID="call-manager-button"
            style={styles.ctaBtn}
            onPress={callManager}
            activeOpacity={0.9}
          >
            <Phone size={20} color="#fff" strokeWidth={2.8} />
            <Text style={styles.ctaText}>Call Manager</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  heroPad: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 8 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  priceTag: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 24,
    marginBottom: 12,
  },
  priceTagText: { color: "#fff", fontFamily: "Outfit_800ExtraBold", fontSize: 13, letterSpacing: 0.3 },
  title: { fontFamily: "Outfit_800ExtraBold", fontSize: 26, color: colors.textPrimary, lineHeight: 32 },
  company: { fontFamily: "Manrope_600SemiBold", fontSize: 13, color: colors.primaryDark, marginTop: 6, textTransform: "uppercase", letterSpacing: 1 },

  bentoRow: { flexDirection: "row", gap: 12 },
  bentoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  bentoLabel: { fontFamily: "Manrope_600SemiBold", fontSize: 11, color: colors.textSecondary, marginTop: 10, letterSpacing: 1 },
  bentoValue: { fontFamily: "Outfit_700Bold", fontSize: 15, color: colors.textPrimary, marginTop: 4 },
  bentoSub: { fontFamily: "Manrope_500Medium", fontSize: 12, color: colors.primary, marginTop: 2 },

  sectionTitleRow: { marginTop: 22, marginBottom: 10, paddingHorizontal: 2 },
  sectionTitle: { fontFamily: "Outfit_700Bold", fontSize: 16, color: colors.textPrimary },
  plainCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  body: { fontFamily: "Manrope_500Medium", fontSize: 15, lineHeight: 22, color: colors.textPrimary },

  managerRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  managerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  managerInitials: { color: colors.primaryDark, fontFamily: "Outfit_800ExtraBold", fontSize: 18 },
  managerName: { fontFamily: "Outfit_700Bold", fontSize: 16, color: colors.textPrimary },
  managerMetaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 3 },
  managerMeta: { fontFamily: "Manrope_500Medium", fontSize: 13, color: colors.textSecondary },

  ctaWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  ctaBtn: {
    height: 62,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  ctaText: { color: "#fff", fontFamily: "Outfit_800ExtraBold", fontSize: 18 },
});
