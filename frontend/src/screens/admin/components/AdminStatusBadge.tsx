import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../../theme/colors";
import { JobStatus, JobType } from "../../../types";

const STATUS_STYLE: Record<JobStatus, { label: string; fg: string; bg: string }> = {
  active: { label: "ON TRACK", fg: colors.statusOnTrack, bg: colors.statusOnTrackBg },
  on_track: { label: "ON TRACK", fg: colors.statusOnTrack, bg: colors.statusOnTrackBg },
  delayed: { label: "DELAYED", fg: colors.statusDelayed, bg: colors.statusDelayedBg },
  on_hold: { label: "AWAITING PARTS", fg: colors.statusAwaitingParts, bg: colors.statusAwaitingPartsBg },
  complete: { label: "COMPLETE", fg: colors.statusComplete, bg: colors.statusCompleteBg },
  invoiced: { label: "INVOICED", fg: colors.statusComplete, bg: colors.statusCompleteBg },
  no_invoice: { label: "NO INVOICE", fg: colors.statusNeutral, bg: colors.statusNeutralBg },
  no_charge: { label: "NO CHARGE", fg: colors.statusNeutral, bg: colors.statusNeutralBg },
};

export function AdminStatusBadge({ status }: { status: JobStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <View style={[badgeStyles.badge, { backgroundColor: s.bg }]}>
      <Text style={[badgeStyles.text, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

export function JobTypeBadge({ jobType }: { jobType: JobType }) {
  const isNew = jobType === "new";
  return (
    <View style={[badgeStyles.badge, isNew ? badgeStyles.newBg : badgeStyles.reworkBg]}>
      <Text style={[badgeStyles.text, { color: isNew ? colors.white : colors.textPrimary }]}>
        {isNew ? "New" : "Rework"}
      </Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  text: { fontSize: 11, fontWeight: "700" },
  newBg: { backgroundColor: colors.black },
  reworkBg: { backgroundColor: colors.statusNeutralBg },
});
