import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { api } from "../../../api/client";
import { colors } from "../../../theme/colors";
import { WeeklyPlanEntry } from "../../../types";

const DAY_LABELS: Record<WeeklyPlanEntry["day"], string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
};

const DAY_ORDER: WeeklyPlanEntry["day"][] = ["monday", "tuesday", "wednesday", "thursday", "friday"];

export function WeeklyPlanPanel() {
  const [entries, setEntries] = useState<WeeklyPlanEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      api
        .listWeeklyPlan()
        .then(setEntries)
        .finally(() => setLoading(false));
    }, [])
  );

  const sections = DAY_ORDER.map((day) => ({
    day,
    label: DAY_LABELS[day],
    data: entries.filter((e) => e.day === day),
  })).filter((section) => section.data.length > 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Mechanic Plan</Text>
        <Text style={styles.cardSubtitle}>Job assignments by mechanic for the current working week</Text>

        {loading ? (
          <ActivityIndicator style={{ marginVertical: 32 }} />
        ) : sections.length === 0 ? (
          <Text style={styles.emptyText}>No mechanics scheduled yet.</Text>
        ) : (
          sections.map((section) => (
            <View key={section.day} style={styles.daySection}>
              <Text style={styles.dayLabel}>{section.label.toUpperCase()}</Text>

              <View style={styles.headerRow}>
                <Text style={[styles.headerCell, { flex: 1.2 }]}>Mechanic</Text>
                <Text style={[styles.headerCell, { flex: 1 }]}>Vehicle</Text>
                <Text style={[styles.headerCell, { flex: 1.8 }]}>Work Summary</Text>
                <Text style={[styles.headerCell, { flex: 1 }]}>Job Date</Text>
                <Text style={[styles.headerCell, { flex: 0.9 }]}>EDD</Text>
                <Text style={[styles.headerCell, { flex: 1 }]}>Planned Hrs</Text>
              </View>

              {section.data.map((entry) => (
                <View key={entry.id} style={styles.row}>
                  <Text style={[styles.cell, { flex: 1.2, fontWeight: "700" }]}>{entry.mechanic}</Text>
                  <Text style={[styles.cell, { flex: 1 }]}>{entry.vehicle ?? "—"}</Text>
                  <Text style={[styles.cell, { flex: 1.8 }]} numberOfLines={2}>
                    {entry.workSummary ?? "—"}
                  </Text>
                  <Text style={[styles.cell, { flex: 1 }]}>{entry.jobDate ?? "—"}</Text>
                  <Text style={[styles.cell, { flex: 0.9 }]}>{entry.edd ?? "—"}</Text>
                  <Text style={[styles.cell, { flex: 1 }]}>
                    {entry.plannedLabourHours !== undefined ? `${entry.plannedLabourHours}h` : "—"}
                  </Text>
                </View>
              ))}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 20 },
  cardTitle: { fontSize: 17, fontWeight: "800", color: colors.textPrimary },
  cardSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },
  emptyText: { color: colors.textMuted, fontSize: 13, paddingVertical: 20, textAlign: "center" },
  daySection: { marginTop: 16 },
  dayLabel: { fontSize: 12, fontWeight: "800", color: colors.brandRed, marginBottom: 6 },
  headerRow: { flexDirection: "row", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerCell: { fontSize: 12, fontWeight: "700", color: colors.textSecondary },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  cell: { fontSize: 13, color: colors.textPrimary },
});
