import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0B1020" },
          headerTintColor: "#F4F7FF",
          contentStyle: { backgroundColor: "#0B1020" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "CloudflarePilot" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
