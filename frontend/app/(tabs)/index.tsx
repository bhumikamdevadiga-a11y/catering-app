import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import { MapPin, RefreshCw } from "lucide-react-native";
import { useAuth } from "../../src/lib/auth";
import { api, formatApiError } from "../../src/lib/api";
import { JobCard, Job } from "../../src/components/JobCard";
import { colors, radius } from "../../src/theme";

export default function Feed() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locLabel, setLocLabel] = useState<string>("Detecting location…");

  const loadWorkerFeed = useCallback(async () => {
    try {
      setLocLabel("Detecting location…");
      const { status } = await Location.requestForegroundPermissionsAsync();
      let lat = 19.076;
      let lng = 72.8777; // Mumbai default
      let label = "Mumbai (default)";
      if (status === "granted") {
        const pos = await Location.getCurrentPositionAsync({});
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        label = `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
        try {
          const places = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
          if (places[0]) {
            const p = places[0];
            label = [p.city || p.subregion, p.region].filter(Boolean).join(", ") || label;
          }
        } catch {}
      }
      setLocLabel(label);
      const { data } = await api.get<Job[]>("/jobs/nearby", { params: { lat, lng, radius_km: 500 } });
      setJobs(data);
    } catch (e: any) {
      Alert.alert("Failed to load jobs", formatApiError(e));
    }
  }, []);

  const loadManagerFeed = useCallback(async () => {
    try {
      const { data } = await api.get<Job[]>("/jobs/mine");
      setJobs(data);
    } catch (e: any) {
      Alert.alert("Failed to load your jobs", formatApiError(e));
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (isManager) await loadManagerFeed();
      else await loadWorkerFeed();
    } finally {
      setLoading(false);
    }
  }, [isManager, loadManagerFeed, loadWorkerFeed]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (isManager) await loadManagerFeed();
    else await loadWorkerFeed();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]} testID="feed-screen">
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Hi {user?.name.split(" ")[0] || "there"}</Text>
          <Text style={styles.headline}>{isManager ? "Your posted jobs" : "Gigs near you"}</Text>
          {!isManager ? (
            <View style={styles.locRow}>
              <MapPin size={13} color={colors.primary} strokeWidth={2.5} />
              <Text style={styles.locText} numberOfLines={1}>
                {locLabel}
              </Text>
            </View>
          ) : null}
        </View>
        <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn} testID="refresh-button">
          <RefreshCw size={18} color={colors.textPrimary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          renderItem={({ item }) => <JobCard job={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>
                {isManager ? "You haven't posted any jobs yet" : "No jobs found nearby"}
              </Text>
              <Text style={styles.emptySub}>
                {isManager ? "Tap 'Post Job' to create your first listing." : "Pull down to refresh or expand your search."}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: colors.background,
  },
  greeting: { fontFamily: "Manrope_500Medium", fontSize: 13, color: colors.textSecondary, textTransform: "uppercase", letterSpacing: 1.2 },
  headline: { fontFamily: "Outfit_800ExtraBold", fontSize: 26, color: colors.textPrimary, marginTop: 2 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  locText: { fontFamily: "Manrope_500Medium", fontSize: 12, color: colors.textSecondary, flex: 1 },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 20 },
  emptyTitle: { fontFamily: "Outfit_700Bold", fontSize: 17, color: colors.textPrimary, textAlign: "center", marginBottom: 6 },
  emptySub: { fontFamily: "Manrope_500Medium", fontSize: 14, color: colors.textSecondary, textAlign: "center" },
});
