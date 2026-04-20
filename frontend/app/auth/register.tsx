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
import { useRouter } from "expo-router";
import { ArrowLeft, ClipboardList, UtensilsCrossed } from "lucide-react-native";
import { useAuth } from "../../src/lib/auth";
import { formatApiError } from "../../src/lib/api";
import { colors, radius } from "../../src/theme";

type Role = "manager" | "worker";

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [role, setRole] = useState<Role>("worker");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      Alert.alert("Missing info", "Please fill in all required fields");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register({
        email: email.trim(),
        password,
        name: name.trim(),
        phone: phone.trim(),
        role,
        company_name: role === "manager" ? companyName.trim() : undefined,
      });
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Registration failed", formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} testID="register-screen">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.back} testID="register-back">
            <ArrowLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Choose your role to get started</Text>

          <View style={styles.roleRow}>
            <RoleCard
              testID="role-worker-card"
              active={role === "worker"}
              label="I'm a Worker"
              sub="Find gigs near me"
              Icon={UtensilsCrossed}
              onPress={() => setRole("worker")}
            />
            <RoleCard
              testID="role-manager-card"
              active={role === "manager"}
              label="I'm a Manager"
              sub="Hire staff for events"
              Icon={ClipboardList}
              onPress={() => setRole("manager")}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              testID="register-name-input"
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ravi Kumar"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              testID="register-email-input"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone number</Text>
            <TextInput
              testID="register-phone-input"
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {role === "manager" && (
            <View style={styles.field}>
              <Text style={styles.label}>Company / catering name (optional)</Text>
              <TextInput
                testID="register-company-input"
                style={styles.input}
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="Ravi's Caterers"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              testID="register-password-input"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <TouchableOpacity
            testID="register-submit-button"
            style={[styles.primaryBtn, loading && { opacity: 0.6 }]}
            onPress={submit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            testID="go-to-login"
            style={styles.linkBtn}
            onPress={() => router.replace("/auth/login")}
          >
            <Text style={styles.linkText}>
              Already registered? <Text style={styles.linkBold}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RoleCard({
  active,
  label,
  sub,
  Icon,
  onPress,
  testID,
}: {
  active: boolean;
  label: string;
  sub: string;
  Icon: any;
  onPress: () => void;
  testID: string;
}) {
  return (
    <TouchableOpacity
      testID={testID}
      style={[styles.roleCard, active && styles.roleCardActive]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
        <Icon size={26} color={active ? "#fff" : colors.primary} strokeWidth={2.5} />
      </View>
      <Text style={[styles.roleLabel, active && { color: colors.primaryDark }]}>{label}</Text>
      <Text style={styles.roleSub}>{sub}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { padding: 24, paddingTop: 8, paddingBottom: 40 },
  back: { width: 44, height: 44, alignItems: "flex-start", justifyContent: "center", marginBottom: 8 },
  title: { fontFamily: "Outfit_800ExtraBold", fontSize: 30, color: colors.textPrimary, marginBottom: 6 },
  subtitle: { fontFamily: "Manrope_500Medium", fontSize: 15, color: colors.textSecondary, marginBottom: 20 },
  roleRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  roleCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.border,
    minHeight: 140,
  },
  roleCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  iconWrapActive: { backgroundColor: colors.primary },
  roleLabel: { fontFamily: "Outfit_700Bold", fontSize: 16, color: colors.textPrimary, marginBottom: 4 },
  roleSub: { fontFamily: "Manrope_500Medium", fontSize: 13, color: colors.textSecondary },
  field: { marginBottom: 14 },
  label: { fontFamily: "Manrope_600SemiBold", fontSize: 13, color: colors.textSecondary, marginBottom: 8, marginLeft: 4 },
  input: {
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    fontFamily: "Manrope_500Medium",
    fontSize: 16,
    color: colors.textPrimary,
  },
  primaryBtn: {
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  primaryBtnText: { color: "#fff", fontFamily: "Outfit_700Bold", fontSize: 17 },
  linkBtn: { alignItems: "center", paddingVertical: 18 },
  linkText: { fontFamily: "Manrope_500Medium", color: colors.textSecondary, fontSize: 14 },
  linkBold: { color: colors.primary, fontFamily: "Outfit_700Bold" },
});
