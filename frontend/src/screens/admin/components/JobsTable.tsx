import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../../theme/colors";
import { JobCard } from "../../../types";
import { AdminStatusBadge, JobTypeBadge } from "./AdminStatusBadge";

const COLUMNS = [
  { key: "regNo", label: "Reg No", flex: 1.1 },
  { key: "customer", label: "Customer Name", flex: 1.4 },
  { key: "jobType", label: "Job Type", flex: 0.9 },
  { key: "jobDate", label: "Date Opened", flex: 1 },
  { key: "edd", label: "E.D.D", flex: 1 },
  { key: "daysInSystem", label: "Days in System", flex: 1.1 },
  { key: "status", label: "Status", flex: 1.3 },
  { key: "technician", label: "Technician Assigned", flex: 1.4 },
] as const;

export function JobsTable({ cards, onRowPress }: { cards: JobCard[]; onRowPress: (card: JobCard) => void }) {
  return (
    <View>
      <View style={styles.headerRow}>
        {COLUMNS.map((col) => (
          <Text key={col.key} style={[styles.headerCell, { flex: col.flex }]}>
            {col.label}
          </Text>
        ))}
      </View>

      {cards.map((card) => {
        const isDelayed = card.status === "delayed";
        return (
          <Pressable
            key={card.id}
            onPress={() => onRowPress(card)}
            style={[styles.row, isDelayed && styles.rowDelayed]}
          >
            <Text style={[styles.cell, styles.regNo, { flex: COLUMNS[0].flex }]}>
              {card.vehicleReg ?? "—"}
            </Text>
            <Text style={[styles.cell, { flex: COLUMNS[1].flex }]}>{card.customer}</Text>
            <View style={{ flex: COLUMNS[2].flex }}>
              <JobTypeBadge jobType={card.jobType} />
            </View>
            <Text style={[styles.cell, { flex: COLUMNS[3].flex }]}>{card.jobDate}</Text>
            <Text style={[styles.cell, { flex: COLUMNS[4].flex }, isDelayed && styles.eddDelayed]}>
              {card.edd}
            </Text>
            <Text style={[styles.cell, { flex: COLUMNS[5].flex }]}>{card.daysInSystem} days</Text>
            <View style={{ flex: COLUMNS[6].flex }}>
              <AdminStatusBadge status={card.status} />
            </View>
            <Text style={[styles.cell, { flex: COLUMNS[7].flex }]}>{card.technician ?? "Unassigned"}</Text>
          </Pressable>
        );
      })}

      {cards.length === 0 && (
        <View style={styles.emptyRow}>
          <Text style={styles.emptyText}>No job cards yet. Use "Add New Job" to create one.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerCell: { fontSize: 12, fontWeight: "700", color: colors.textSecondary },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowDelayed: { backgroundColor: colors.statusDelayedBg },
  cell: { fontSize: 13, color: colors.textPrimary },
  regNo: { fontWeight: "700" },
  eddDelayed: { color: colors.statusDelayed, fontWeight: "700" },
  emptyRow: { paddingVertical: 32, alignItems: "center" },
  emptyText: { color: colors.textMuted, fontSize: 13 },
});
