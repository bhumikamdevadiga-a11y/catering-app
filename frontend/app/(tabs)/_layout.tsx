import { Tabs } from "expo-router";
import { Home, PlusCircle, User } from "lucide-react-native";
import { useAuth } from "../../src/lib/auth";
import { colors } from "../../src/theme";

export default function TabsLayout() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#A8A29E",
        tabBarLabelStyle: { fontFamily: "Manrope_600SemiBold", fontSize: 11, marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          paddingTop: 6,
          height: 72,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: isManager ? "My Jobs" : "Nearby",
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: isManager ? "Post Job" : "Post",
          tabBarIcon: ({ color, size }) => <PlusCircle size={size} color={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <User size={size} color={color} strokeWidth={2.5} />,
        }}
      />
    </Tabs>
  );
}
