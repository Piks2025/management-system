import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../../theme/colors";
import { api } from "../../../api/client";
import { mockTechnicians } from "../mockData";

/**
 * There's no Staff/Technician backend entity yet, so names/emails are
 * mocked, but the active-job count is real: it counts open job cards
 * whose `technician` field matches, so this reflects live data once
 * job cards start naming real technicians.
 */
export function StaffPanel() {
  const [activeJobCounts, setActiveJobCounts] = useState<Record<string, number>>({});

  useFocusEffect(
    useCallback(() => {
      api.listJobCards().then((cards) => {
        const counts: Record<string, number> = {};
        for (const card of cards) {
          if (!card.technician || card.status === "complete") continue;
          counts[card.technician] = (counts[card.technician] ?? 0) + 1;
        }
        setActiveJobCounts(counts);
      });
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Technicians</Text>
        <Text style={styles.cardSubtitle}>Manage workshop staff and assignments</Text>

        <View style={styles.headerRow}>
          <Text style={[styles.headerCell, { flex: 1.2 }]}>Name</Text>
          <Text style={[styles.headerCell, { flex: 1.6 }]}>Email</Text>
          <Text style={[styles.headerCell, { flex: 1 }]}>Active Jobs</Text>
          <Text style={[styles.headerCell, { flex: 1 }]}>Status</Text>
        </View>

        {mockTechnicians.map((tech) => {
          const activeJobs = activeJobCounts[tech.name] ?? 0;
          const busy = activeJobs >= 3;
          return (
            <View key={tech.name} style={styles.row}>
              <Text style={[styles.cell, { flex: 1.2, fontWeight: "700" }]}>{tech.name}</Text>
              <Text style={[styles.cell, { flex: 1.6 }]}>{tech.email}</Text>
              <Text style={[styles.cell, { flex: 1 }]}>🔧 {activeJobs}</Text>
              <View style={{ flex: 1 }}>
                <View style={[styles.statusPill, busy ? styles.busy : styles.available]}>
                  <Text style={[styles.statusPillText, { color: busy ? colors.statusAwaitingParts : colors.statusOnTrack }]}>
                    {busy ? "Busy" : "Available"}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 20 },
  cardTitle: { fontSize: 17, fontWeight: "800", color: colors.textPrimary },
  cardSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },
  headerRow: { flexDirection: "row", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerCell: { fontSize: 12, fontWeight: "700", color: colors.textSecondary },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  cell: { fontSize: 13, color: colors.textPrimary },
  statusPill: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusPillText: { fontSize: 12, fontWeight: "700" },
  busy: { backgroundColor: colors.statusAwaitingPartsBg },
  available: { backgroundColor: colors.statusOnTrackBg },
});
