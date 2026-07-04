import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../../theme/colors";

export type AdminTab = "dashboard" | "bookings" | "weeklyPlan" | "staff" | "reports";

const NAV_ITEMS: { key: AdminTab; label: string; glyph: string }[] = [
  { key: "dashboard", label: "Dashboard", glyph: "▦" },
  { key: "bookings", label: "Bookings", glyph: "🗓" },
  { key: "weeklyPlan", label: "Weekly Plan", glyph: "🛠" },
  { key: "staff", label: "Staff", glyph: "👥" },
  { key: "reports", label: "Reports", glyph: "📄" },
];

export function Sidebar({
  active,
  onSelect,
}: {
  active: AdminTab;
  onSelect: (tab: AdminTab) => void;
}) {
  return (
    <View style={styles.sidebar}>
      <View style={styles.header}>
        <Text style={styles.title}>Mr. Cruiser</Text>
        <Text style={styles.subtitle}>Workshop Management</Text>
      </View>

      <View style={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === active;
          return (
            <Pressable
              key={item.key}
              onPress={() => onSelect(item.key)}
              style={[styles.navItem, isActive && styles.navItemActive]}
            >
              <Text style={styles.navGlyph}>{item.glyph}</Text>
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarGlyph}>👤</Text>
        </View>
        <View>
          <Text style={styles.footerName}>Manager</Text>
          <Text style={styles.footerEmail}>manager@mrcruiserzim.com</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    backgroundColor: colors.white,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingVertical: 20,
    justifyContent: "space-between",
  },
  header: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontSize: 18, fontWeight: "800", color: colors.textPrimary },
  subtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  nav: { flex: 1, paddingHorizontal: 12, gap: 4 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 10,
  },
  navItemActive: { backgroundColor: colors.brandRedTint },
  navGlyph: { fontSize: 15, width: 18, textAlign: "center", color: colors.textSecondary },
  navLabel: { fontSize: 14, color: colors.textSecondary, fontWeight: "600" },
  navLabelActive: { color: colors.brandRed },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarGlyph: { fontSize: 14 },
  footerName: { fontSize: 13, fontWeight: "700", color: colors.textPrimary },
  footerEmail: { fontSize: 11, color: colors.textMuted },
});
