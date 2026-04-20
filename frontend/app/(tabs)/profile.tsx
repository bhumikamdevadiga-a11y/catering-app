import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LogOut, Mail, Phone, Briefcase, User as UserIcon, ShieldCheck } from "lucide-react-native";
import { useAuth } from "../../src/lib/auth";
import { colors, radius } from "../../src/theme";

export default function Profile() {
  const { user, logout } = useAuth();

  const confirmLogout = () => {
    Alert.alert("Log out?", "You'll need to sign in again.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => logout() },
    ]);
  };

  if (!user) return null;
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <SafeAreaView style={styles.root} edges={["top"]} testID="profile-screen">
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48 }}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <View style={styles.roleBadge}>
            <ShieldCheck size={13} color={colors.primaryDark} strokeWidth={2.5} />
            <Text style={styles.roleText}>{user.role === "manager" ? "Catering Manager" : "Catering Worker"}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Row icon={<Mail size={18} color={colors.primary} strokeWidth={2.5} />} label="Email" value={user.email} />
          <Divider />
          <Row icon={<Phone size={18} color={colors.primary} strokeWidth={2.5} />} label="Phone" value={user.phone} />
          {user.role === "manager" && user.company_name ? (
            <>
              <Divider />
              <Row
                icon={<Briefcase size={18} color={colors.primary} strokeWidth={2.5} />}
                label="Company"
                value={user.company_name}
              />
            </>
          ) : null}
          <Divider />
          <Row
            icon={<UserIcon size={18} color={colors.primary} strokeWidth={2.5} />}
            label="Member since"
            value={new Date(user.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          />
        </View>

        <TouchableOpacity
          testID="logout-button"
          style={styles.logoutBtn}
          onPress={confirmLogout}
          activeOpacity={0.85}
        >
          <LogOut size={18} color={colors.error} strokeWidth={2.5} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { alignItems: "center", marginBottom: 24, marginTop: 12 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { color: "#fff", fontFamily: "Outfit_800ExtraBold", fontSize: 32 },
  name: { fontFamily: "Outfit_800ExtraBold", fontSize: 24, color: colors.textPrimary, marginBottom: 8 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  roleText: { fontFamily: "Outfit_700Bold", fontSize: 12, color: colors.primaryDark, textTransform: "uppercase", letterSpacing: 1 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 16, gap: 14 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { fontFamily: "Manrope_500Medium", fontSize: 12, color: colors.textSecondary, textTransform: "uppercase", letterSpacing: 1 },
  rowValue: { fontFamily: "Outfit_700Bold", fontSize: 15, color: colors.textPrimary, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.borderLight, marginHorizontal: 12 },
  logoutBtn: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutText: { fontFamily: "Outfit_700Bold", fontSize: 16, color: colors.error },
});
