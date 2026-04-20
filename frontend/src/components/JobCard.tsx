import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MapPin, Users, Calendar, IndianRupee } from "lucide-react-native";
import { useRouter } from "expo-router";
import { colors, radius } from "../theme";

export type Job = {
  id: string;
  manager_id: string;
  manager_name: string;
  manager_phone: string;
  manager_company?: string | null;
  title: string;
  description: string;
  event_date: string;
  location_name: string;
  latitude: number;
  longitude: number;
  workers_needed: number;
  pay_per_worker: number;
  created_at: string;
  distance_km?: number | null;
};

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

export function JobCard({ job }: { job: Job }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      testID={`job-card-${job.id}`}
      activeOpacity={0.85}
      onPress={() => router.push(`/job/${job.id}`)}
      style={styles.card}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>
          {job.title}
        </Text>
        <View style={styles.priceTag}>
          <IndianRupee size={12} color={colors.primaryDark} strokeWidth={3} />
          <Text style={styles.priceText}>{Math.round(job.pay_per_worker)}</Text>
        </View>
      </View>

      {job.manager_company ? <Text style={styles.company}>{job.manager_company}</Text> : null}

      <View style={styles.metaRow}>
        <MapPin size={15} color={colors.textSecondary} strokeWidth={2.5} />
        <Text style={styles.metaText} numberOfLines={1}>
          {job.location_name}
          {typeof job.distance_km === "number" ? `  ·  ${job.distance_km.toFixed(1)} km` : ""}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Calendar size={15} color={colors.textSecondary} strokeWidth={2.5} />
        <Text style={styles.metaText}>{formatDate(job.event_date)}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.metaRow}>
          <Users size={15} color={colors.primary} strokeWidth={2.5} />
          <Text style={styles.needed}>
            {job.workers_needed} worker{job.workers_needed > 1 ? "s" : ""} needed
          </Text>
        </View>
        <Text style={styles.viewCta}>View →</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 },
  title: { flex: 1, fontFamily: "Outfit_700Bold", fontSize: 18, color: colors.textPrimary, paddingRight: 10 },
  priceTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 2,
  },
  priceText: { fontFamily: "Outfit_800ExtraBold", fontSize: 14, color: colors.primaryDark },
  company: { fontFamily: "Manrope_600SemiBold", fontSize: 12, color: colors.primary, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  metaText: { fontFamily: "Manrope_500Medium", fontSize: 13, color: colors.textSecondary, flex: 1 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  needed: { fontFamily: "Outfit_700Bold", fontSize: 13, color: colors.primary },
  viewCta: { fontFamily: "Outfit_700Bold", fontSize: 13, color: colors.textPrimary },
});
