import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../../theme/colors";

export function StatCard({
  label,
  value,
  glyph,
  tint,
}: {
  label: string;
  value: number | string;
  glyph: string;
  tint: "red" | "green" | "neutral";
}) {
  const tintStyles = TINTS[tint];
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={[styles.iconWrap, { backgroundColor: tintStyles.bg }]}>
        <Text style={[styles.icon, { color: tintStyles.fg }]}>{glyph}</Text>
      </View>
    </View>
  );
}

const TINTS: Record<string, { bg: string; fg: string }> = {
  red: { bg: colors.statusDelayedBg, fg: colors.statusDelayed },
  green: { bg: colors.statusOnTrackBg, fg: colors.statusOnTrack },
  neutral: { bg: colors.brandRedTint, fg: colors.brandRed },
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  label: { fontSize: 13, color: colors.textSecondary, marginBottom: 10 },
  value: { fontSize: 26, fontWeight: "800", color: colors.textPrimary },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { fontSize: 17 },
});
