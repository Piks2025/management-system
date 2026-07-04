import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/colors";
import { api } from "../../../api/client";
import { JobsReport } from "../../../types";

type RangeMode = "week" | "month" | "custom";

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function computeRange(mode: RangeMode, customFrom: string, customTo: string): { from: string; to: string } {
  const today = new Date();
  if (mode === "week") {
    const from = new Date(today);
    from.setDate(from.getDate() - 7);
    return { from: toIsoDate(from), to: toIsoDate(today) };
  }
  if (mode === "month") {
    const from = new Date(today);
    from.setMonth(from.getMonth() - 1);
    return { from: toIsoDate(from), to: toIsoDate(today) };
  }
  return { from: customFrom, to: customTo };
}

export function ReportsPanel() {
  const [mode, setMode] = useState<RangeMode>("week");
  const [customFrom, setCustomFrom] = useState(toIsoDate(new Date(Date.now() - 30 * 86400000)));
  const [customTo, setCustomTo] = useState(toIsoDate(new Date()));
  const [report, setReport] = useState<JobsReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const range = computeRange(mode, customFrom, customTo);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      setReport(await api.getJobsReport(range.from, range.to));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reports</Text>
        <Text style={styles.cardSubtitle}>Generate job reports for the past week, past month, or a custom range.</Text>

        <View style={styles.modeRow}>
          {(["week", "month", "custom"] as RangeMode[]).map((m) => (
            <Pressable
              key={m}
              style={[styles.modeButton, mode === m && styles.modeButtonActive]}
              onPress={() => setMode(m)}
            >
              <Text style={[styles.modeButtonText, mode === m && styles.modeButtonTextActive]}>
                {m === "week" ? "Past Week" : m === "month" ? "Past Month" : "Custom"}
              </Text>
            </Pressable>
          ))}
        </View>

        {mode === "custom" ? (
          <View style={styles.customRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>From</Text>
              <TextInput style={styles.input} value={customFrom} onChangeText={setCustomFrom} placeholder="YYYY-MM-DD" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>To</Text>
              <TextInput style={styles.input} value={customTo} onChangeText={setCustomTo} placeholder="YYYY-MM-DD" />
            </View>
          </View>
        ) : (
          <Text style={styles.rangeText}>
            {range.from} → {range.to}
          </Text>
        )}

        <Pressable style={styles.generateButton} onPress={handleGenerate}>
          <Text style={styles.generateButtonText}>{loading ? "Generating..." : "Generate Report"}</Text>
        </Pressable>

        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      {loading && <ActivityIndicator style={{ marginTop: 24 }} />}

      {report && !loading && (
        <View style={[styles.card, { marginTop: 20 }]}>
          <View style={styles.reportHeaderRow}>
            <Text style={styles.cardTitle}>
              Job Report: {report.from} to {report.to}
            </Text>
            <Pressable
              style={styles.downloadButton}
              onPress={() => api.downloadJobsReportCsv(report.from, report.to)}
            >
              <Text style={styles.downloadButtonText}>⬇ Download CSV</Text>
            </Pressable>
          </View>

          <View style={styles.statsGrid}>
            <Stat label="Total Jobs" value={report.totalJobs} />
            <Stat label="Completed" value={report.completedJobs} />
            <Stat label="Active" value={report.activeJobs} />
            <Stat label="Delayed" value={report.delayedJobs} />
            <Stat label="Invoiced" value={`$${report.totalInvoiced.toFixed(2)}`} />
            <Stat label="Paid" value={`$${report.totalPaid.toFixed(2)}`} />
            <Stat label="Outstanding" value={`$${report.totalOutstanding.toFixed(2)}`} />
          </View>

          {report.jobs.length === 0 && (
            <Text style={styles.emptyText}>No job cards fall within this date range.</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 20 },
  cardTitle: { fontSize: 17, fontWeight: "800", color: colors.textPrimary },
  cardSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 16 },
  modeRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  modeButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 9 },
  modeButtonActive: { backgroundColor: colors.brandRed, borderColor: colors.brandRed },
  modeButtonText: { fontSize: 13, fontWeight: "700", color: colors.textSecondary },
  modeButtonTextActive: { color: colors.white },
  customRow: { flexDirection: "row", gap: 12, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13, color: colors.textPrimary },
  rangeText: { fontSize: 13, color: colors.textSecondary, marginBottom: 14 },
  generateButton: { backgroundColor: colors.brandRed, borderRadius: 8, paddingVertical: 12, alignItems: "center" },
  generateButtonText: { color: colors.white, fontWeight: "700", fontSize: 14 },
  error: { color: colors.statusDelayed, fontSize: 12, marginTop: 10 },
  reportHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  downloadButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 9 },
  downloadButtonText: { fontSize: 13, fontWeight: "700", color: colors.textPrimary },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  stat: { minWidth: 120, backgroundColor: colors.background, borderRadius: 10, padding: 14 },
  statValue: { fontSize: 20, fontWeight: "800", color: colors.textPrimary },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  emptyText: { color: colors.textMuted, fontSize: 13, marginTop: 16, textAlign: "center" },
});
