import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { JobStatus } from "../types";

const STATUS_COLORS: Record<JobStatus, string> = {
  on_track: "#2E7D32",
  active: "#2E7D32",
  delayed: "#C62828",
  on_hold: "#F9A825",
  invoiced: "#1565C0",
  no_invoice: "#6A1B9A",
  no_charge: "#616161",
  complete: "#1565C0",
};

const STATUS_LABELS: Record<JobStatus, string> = {
  on_track: "On Track",
  active: "Active",
  delayed: "Delayed",
  on_hold: "On Hold",
  invoiced: "Invoiced",
  no_invoice: "No Invoice",
  no_charge: "No Charge",
  complete: "Complete",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <View style={[styles.badge, { backgroundColor: STATUS_COLORS[status] }]}>
      <Text style={styles.text}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  text: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
