import { StyleSheet, Text, View } from "react-native";

const capabilities = [
  "AI CloudOps Assistant",
  "Advanced DNS Toolkit",
  "Cloud Monitoring",
  "Workers & D1 Editor",
  "Offline Mode",
];

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>CLOUD OPERATIONS</Text>
      <Text accessibilityRole="header" style={styles.title}>
        CloudflarePilot
      </Text>
      <Text style={styles.subtitle}>
        Your Cloudflare workspace, under your control.
      </Text>
      <View style={styles.panel}>
        {capabilities.map((item) => (
          <View key={item} style={styles.row}>
            <View style={styles.dot} />
            <Text style={styles.item}>{item}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.locale}>বাংলা · English</Text>
      <Text style={styles.note}>
        Independent project. Not affiliated with Cloudflare, Inc.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 28,
    backgroundColor: "#0B1020",
  },
  eyebrow: {
    color: "#66D9FF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    color: "#F4F7FF",
    fontSize: 34,
    fontWeight: "800",
  },
  subtitle: {
    color: "#AAB6D3",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
    marginBottom: 28,
  },
  panel: {
    backgroundColor: "#141D33",
    borderColor: "#263552",
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 18,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#66D9FF",
  },
  item: {
    color: "#E5ECFF",
    fontSize: 15,
  },
  locale: {
    color: "#9C8BFF",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 24,
  },
  note: {
    color: "#74819F",
    fontSize: 11,
    marginTop: 30,
  },
});
