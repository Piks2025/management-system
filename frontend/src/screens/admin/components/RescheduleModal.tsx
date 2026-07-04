import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/colors";

export function RescheduleModal({
  visible,
  currentDate,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  currentDate: string;
  onClose: () => void;
  onSubmit: (newDate: string) => void;
}) {
  const [date, setDate] = useState(currentDate);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Reschedule Booking</Text>
          <Text style={styles.label}>New Requested Date</Text>
          <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <View style={styles.actions}>
            <Pressable style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.saveButton} onPress={() => onSubmit(date)}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(17,17,17,0.5)", alignItems: "center", justifyContent: "center" },
  card: { width: 360, maxWidth: "90%", backgroundColor: colors.white, borderRadius: 12, padding: 24 },
  title: { fontSize: 16, fontWeight: "800", color: colors.textPrimary, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: colors.textPrimary },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 20 },
  cancelButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  saveButton: { backgroundColor: colors.brandRed, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  saveText: { color: colors.white, fontWeight: "700" },
});
