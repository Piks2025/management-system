import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { api } from "../../../api/client";
import { colors } from "../../../theme/colors";
import { JobCard } from "../../../types";
import { StatCard } from "../components/StatCard";
import { JobsTable } from "../components/JobsTable";

export function DashboardPanel({
  searchQuery,
  onOpenJobCard,
  reloadToken,
}: {
  searchQuery: string;
  onOpenJobCard: (jobCardId: string) => void;
  reloadToken: number;
}) {
  const [cards, setCards] = useState<JobCard[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setCards(await api.listJobCards());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load, reloadToken])
  );

  const today = new Date().toISOString().slice(0, 10);
  const totalActive = cards.filter((c) => c.status === "active" || c.status === "on_track").length;
  const delayedOrOverdue = cards.filter((c) => c.status === "delayed" || c.daysOverdue > 0).length;
  const completedToday = cards.filter((c) => c.status === "complete" && c.dateClosed === today).length;

  const filtered = cards.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return c.customer.toLowerCase().includes(q) || (c.vehicleReg ?? "").toLowerCase().includes(q);
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <View style={styles.statsRow}>
        <StatCard label="Total Active Jobs" value={totalActive} glyph="🔧" tint="neutral" />
        <StatCard label="Delayed/Overdue Jobs" value={delayedOrOverdue} glyph="⚠" tint="red" />
        <StatCard label="Completed Today" value={completedToday} glyph="✓" tint="green" />
      </View>

      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>All Jobs</Text>
        <Text style={styles.tableSubtitle}>Real-time job tracking and status updates</Text>

        {loading ? (
          <ActivityIndicator style={{ marginVertical: 32 }} />
        ) : (
          <JobsTable cards={filtered} onRowPress={(card) => onOpenJobCard(card.id)} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  statsRow: { flexDirection: "row", gap: 16, marginBottom: 20 },
  tableCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  tableTitle: { fontSize: 17, fontWeight: "800", color: colors.textPrimary },
  tableSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },
});
