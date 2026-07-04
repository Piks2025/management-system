import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { api } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import { RootStackParamList } from "../navigation/types";
import { JobCard } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "JobCardDetail">;

export function JobCardDetailScreen({ route }: Props) {
  const { jobCardId } = route.params;
  const [card, setCard] = useState<JobCard | null>(null);

  useFocusEffect(
    useCallback(() => {
      api.getJobCard(jobCardId).then(setCard);
    }, [jobCardId])
  );

  if (!card) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.customer}>{card.customer}</Text>
        <StatusBadge status={card.status} />
      </View>
      <Text style={styles.summary}>{card.jobSummary}</Text>

      <Section title="Vehicle">
        <Field label="Registration" value={card.vehicleReg} />
        <Field label="Make" value={card.vehicleMake} />
        <Field label="Technician" value={card.technician} />
        <Field label="Job Type" value={card.jobType} />
      </Section>

      <Section title="Job Card Numbers">
        <Field label="Manual" value={card.manualJobCardNumber} />
        <Field label="Electronic" value={card.electronicJobCardNumber} />
      </Section>

      <Section title="Timeline">
        <Field label="Job Date" value={card.jobDate} />
        <Field label="E.D.D." value={card.edd} />
        <Field label="Date Closed" value={card.dateClosed} />
        <Field label="Days In System" value={String(card.daysInSystem)} />
        <Field label="Days Overdue" value={String(card.daysOverdue)} />
        <Field label="E.L.T. (days)" value={String(card.elapsedLeadTimeDays)} />
      </Section>

      <Section title="Billing">
        <Field label="Invoice No." value={card.invoiceNumber} />
        <Field label="Invoice Amount" value={formatCurrency(card.invoiceAmount)} />
        <Field label="Amount Paid" value={formatCurrency(card.amountPaid)} />
        <Field label="Balance O/S" value={formatCurrency(card.balanceOutstanding)} />
        <Field label="Receipt No." value={card.receiptNumber} />
        <Field label="Date Paid" value={card.datePaid} />
      </Section>

      {card.managerComment && (
        <Section title="Manager's Comment">
          <Text style={styles.comment}>{card.managerComment}</Text>
        </Section>
      )}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

function formatCurrency(value?: number): string | undefined {
  return value === undefined ? undefined : `$${value.toFixed(2)}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F4F8", padding: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  customer: { fontSize: 22, fontWeight: "800", color: "#0B1F3A", flexShrink: 1, marginRight: 8 },
  summary: { fontSize: 15, color: "#333", marginTop: 6, marginBottom: 16 },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 13, fontWeight: "700", color: "#1565C0", marginBottom: 8, textTransform: "uppercase" },
  fieldRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  fieldLabel: { fontSize: 13, color: "#777" },
  fieldValue: { fontSize: 13, color: "#0B1F3A", fontWeight: "600" },
  comment: { fontSize: 14, color: "#333" },
});
