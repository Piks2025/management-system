import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/colors";
import { api } from "../../../api/client";
import { Department } from "../../../types";

export function AddJobModal({
  visible,
  onClose,
  onCreated,
}: {
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [customer, setCustomer] = useState("");
  const [vehicleReg, setVehicleReg] = useState("");
  const [jobSummary, setJobSummary] = useState("");
  const [jobDate, setJobDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setCustomer("");
    setVehicleReg("");
    setJobSummary("");
    setJobDate(new Date().toISOString().slice(0, 10));
    setError(null);
  };

  const handleCreate = async () => {
    if (!customer || !jobSummary || !jobDate) {
      setError("Customer, job summary and job date are required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.createJobCard({
        department: "work_shop" as Department,
        customer,
        vehicleReg: vehicleReg || undefined,
        jobSummary,
        jobType: "new",
        jobDate,
        status: "active",
      });
      reset();
      onCreated();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create job card");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Add New Job</Text>

          <Text style={styles.label}>Customer</Text>
          <TextInput style={styles.input} value={customer} onChangeText={setCustomer} placeholder="e.g. Raymond Paul" />

          <Text style={styles.label}>Vehicle Reg.</Text>
          <TextInput style={styles.input} value={vehicleReg} onChangeText={setVehicleReg} placeholder="e.g. AEI3869" />

          <Text style={styles.label}>Job Summary</Text>
          <TextInput
            style={styles.input}
            value={jobSummary}
            onChangeText={setJobSummary}
            placeholder="e.g. Check & Quote - low power"
          />

          <Text style={styles.label}>Job Date</Text>
          <TextInput style={styles.input} value={jobDate} onChangeText={setJobDate} placeholder="YYYY-MM-DD" />

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.actions}>
            <Pressable style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.createButton} onPress={handleCreate} disabled={submitting}>
              <Text style={styles.createText}>{submitting ? "Creating..." : "Create Job"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(17,17,17,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: 420,
    maxWidth: "90%",
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 24,
  },
  title: { fontSize: 18, fontWeight: "800", color: colors.textPrimary, marginBottom: 16 },
  label: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginBottom: 4, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  error: { color: colors.statusDelayed, fontSize: 12, marginTop: 10 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 20 },
  cancelButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  createButton: { backgroundColor: colors.brandRed, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  createText: { color: colors.white, fontWeight: "700" },
});
