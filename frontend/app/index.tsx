import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius } from "../src/theme";

const HERO = "https://static.prod-images.emergentagent.com/jobs/5be37f28-2a58-4c89-a508-b9cb19fc848a/images/f52e27a55eb22037e7e8b232d9324c358fbf3a510462d658d3710052aadd5160.png";

export default function Onboarding() {
  const router = useRouter();
  return (
    <View style={styles.root} testID="onboarding-screen">
      <ImageBackground source={{ uri: HERO }} style={styles.hero} resizeMode="cover">
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.35)", "rgba(0,0,0,0.7)"]}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.heroContent}>
          <Text style={styles.brand}>CATERCREW</Text>
        </SafeAreaView>
      </ImageBackground>

      <View style={styles.card}>
        <Text style={styles.title}>Hire local catering staff{"\n"}in minutes.</Text>
        <Text style={styles.subtitle}>
          Connect catering managers with skilled workers for events near you — fast, direct, no middlemen.
        </Text>
        <TouchableOpacity
          testID="get-started-button"
          style={styles.primaryBtn}
          activeOpacity={0.85}
          onPress={() => router.push("/auth/register")}
        >
          <Text style={styles.primaryBtnText}>Get Started</Text>
        </TouchableOpacity>
        <TouchableOpacity
          testID="login-link"
          style={styles.secondaryBtn}
          activeOpacity={0.7}
          onPress={() => router.push("/auth/login")}
        >
          <Text style={styles.secondaryBtnText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const { height } = Dimensions.get("window");
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  hero: { height: height * 0.58 },
  heroContent: { flex: 1, paddingHorizontal: 24 },
  brand: {
    color: "#FFFFFF",
    fontFamily: "Outfit_800ExtraBold",
    fontSize: 18,
    letterSpacing: 4,
    marginTop: 12,
  },
  card: {
    flex: 1,
    marginTop: -40,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
    justifyContent: "center",
  },
  title: {
    fontFamily: "Outfit_800ExtraBold",
    fontSize: 30,
    lineHeight: 36,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  subtitle: {
    fontFamily: "Manrope_500Medium",
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: 28,
  },
  primaryBtn: {
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    letterSpacing: 0.3,
  },
  secondaryBtn: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  secondaryBtnText: {
    color: colors.textSecondary,
    fontFamily: "Manrope_600SemiBold",
    fontSize: 15,
  },
});
