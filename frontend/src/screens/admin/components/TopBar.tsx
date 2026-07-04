import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/colors";

export function TopBar({
  searchValue,
  onSearchChange,
  onAddNewJob,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAddNewJob: () => void;
}) {
  return (
    <View style={styles.bar}>
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by Reg No or Customer..."
          placeholderTextColor={colors.textMuted}
          value={searchValue}
          onChangeText={onSearchChange}
        />
      </View>
      <Pressable style={styles.addButton} onPress={onAddNewJob}>
        <Text style={styles.addButtonText}>+ Add New Job</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
    gap: 16,
  },
  searchWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: 480,
    gap: 8,
  },
  searchIcon: { fontSize: 13 },
  searchInput: { flex: 1, fontSize: 14, color: colors.textPrimary },
  addButton: {
    backgroundColor: colors.brandRed,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: { color: colors.white, fontWeight: "700", fontSize: 14 },
});
