import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/colors";
import { api } from "../../../api/client";
import { Booking, ChatMessage, ChatThread } from "../../../types";
import { RescheduleModal } from "../components/RescheduleModal";

const DELIVERY_LABEL: Record<ChatMessage["deliveryStatus"], { label: string; color: string }> = {
  sent: { label: "Sent via WhatsApp", color: colors.statusOnTrack },
  stored_only: { label: "Stored only — WhatsApp not connected", color: colors.statusAwaitingParts },
  failed: { label: "Failed to send", color: colors.statusDelayed },
};

export function BookingsPanel() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [rescheduling, setRescheduling] = useState<Booking | null>(null);

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [composeText, setComposeText] = useState("");
  const [sending, setSending] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      setBookings(await api.listBookings("pending"));
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const loadThreads = useCallback(async () => {
    const list = await api.listChatThreads();
    setThreads(list);
    setActiveThreadId((prev) => prev ?? list[0]?.id);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
      loadThreads();
    }, [loadBookings, loadThreads])
  );

  useFocusEffect(
    useCallback(() => {
      if (!activeThreadId) return;
      api.listChatMessages(activeThreadId).then(setMessages);
    }, [activeThreadId])
  );

  const activeThread = threads.find((t) => t.id === activeThreadId);

  const handleApprove = async (id: string) => {
    await api.approveBooking(id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleReschedule = async (newDate: string) => {
    if (!rescheduling) return;
    await api.rescheduleBooking(rescheduling.id, newDate);
    setBookings((prev) => prev.filter((b) => b.id !== rescheduling.id));
    setRescheduling(null);
  };

  const handleSend = async () => {
    if (!activeThreadId || !composeText.trim()) return;
    setSending(true);
    try {
      const { message } = await api.sendChatMessage(activeThreadId, composeText.trim());
      setMessages((prev) => [...prev, message]);
      setComposeText("");
      loadThreads();
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Pending Bookings</Text>
        <Text style={styles.cardSubtitle}>Incoming booking requests from WhatsApp bot</Text>

        {loadingBookings ? (
          <ActivityIndicator style={{ marginVertical: 24 }} />
        ) : (
          <>
            <View style={styles.headerRow}>
              <Text style={[styles.headerCell, { flex: 1.2 }]}>Customer Name</Text>
              <Text style={[styles.headerCell, { flex: 1 }]}>Vehicle Make</Text>
              <Text style={[styles.headerCell, { flex: 0.8 }]}>Reg No</Text>
              <Text style={[styles.headerCell, { flex: 1 }]}>Requested Date</Text>
              <Text style={[styles.headerCell, { flex: 1.4, textAlign: "right" }]}>Actions</Text>
            </View>

            {bookings.map((b) => (
              <View key={b.id} style={styles.row}>
                <Text style={[styles.cell, { flex: 1.2, fontWeight: "700" }]}>{b.customerName}</Text>
                <Text style={[styles.cell, { flex: 1 }]}>{b.vehicleMake ?? "—"}</Text>
                <Text style={[styles.cell, { flex: 0.8, fontWeight: "700" }]}>{b.regNo ?? "—"}</Text>
                <Text style={[styles.cell, { flex: 1 }]}>{b.requestedDate}</Text>
                <View style={{ flex: 1.4, flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
                  <Pressable style={styles.approveButton} onPress={() => handleApprove(b.id)}>
                    <Text style={styles.approveText}>APPROVE</Text>
                  </Pressable>
                  <Pressable style={styles.rescheduleButton} onPress={() => setRescheduling(b)}>
                    <Text style={styles.rescheduleText}>RESCHEDULE</Text>
                  </Pressable>
                </View>
              </View>
            ))}

            {bookings.length === 0 && <Text style={styles.emptyText}>No pending bookings.</Text>}
          </>
        )}
      </View>

      <View style={[styles.card, { marginTop: 20, flexDirection: "row", padding: 0, overflow: "hidden" }]}>
        <View style={styles.threadList}>
          <View style={{ padding: 20, paddingBottom: 8 }}>
            <Text style={styles.cardTitle}>Chat Inbox</Text>
            <Text style={styles.cardSubtitle}>WhatsApp conversations requiring manager attention</Text>
          </View>
          {threads.map((thread) => (
            <Pressable
              key={thread.id}
              onPress={() => setActiveThreadId(thread.id)}
              style={[styles.threadItem, thread.id === activeThreadId && styles.threadItemActive]}
            >
              <View style={styles.threadHeaderRow}>
                <Text style={styles.threadName}>{thread.customerName}</Text>
                {thread.needsHandoff && (
                  <View style={styles.handoffTag}>
                    <Text style={styles.handoffText}>Handoff</Text>
                  </View>
                )}
              </View>
              <Text style={styles.threadReg}>{thread.regNo ?? thread.phoneNumber}</Text>
            </Pressable>
          ))}
          {threads.length === 0 && <Text style={[styles.emptyText, { paddingHorizontal: 20 }]}>No conversations yet.</Text>}
        </View>

        <View style={styles.threadPane}>
          {activeThread ? (
            <>
              <Text style={styles.threadPaneName}>{activeThread.customerName}</Text>
              <Text style={styles.threadPaneReg}>{activeThread.regNo ?? activeThread.phoneNumber}</Text>
              <View style={styles.messages}>
                {messages.map((m) => (
                  <View key={m.id}>
                    <View style={[styles.bubble, m.fromCustomer ? styles.bubbleCustomer : styles.bubbleManager]}>
                      <Text style={styles.bubbleText}>{m.text}</Text>
                      <Text style={styles.bubbleTime}>{new Date(m.timestamp).toLocaleString()}</Text>
                    </View>
                    {!m.fromCustomer && (
                      <Text style={[styles.deliveryLabel, { color: DELIVERY_LABEL[m.deliveryStatus].color }]}>
                        {DELIVERY_LABEL[m.deliveryStatus].label}
                      </Text>
                    )}
                  </View>
                ))}
              </View>

              <View style={styles.composeRow}>
                <TextInput
                  style={styles.composeInput}
                  value={composeText}
                  onChangeText={setComposeText}
                  placeholder="Type a reply..."
                  onSubmitEditing={handleSend}
                />
                <Pressable style={styles.sendButton} onPress={handleSend} disabled={sending}>
                  <Text style={styles.sendButtonText}>{sending ? "..." : "Send"}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={styles.emptyText}>Select a conversation.</Text>
          )}
        </View>
      </View>

      {rescheduling && (
        <RescheduleModal
          visible
          currentDate={rescheduling.requestedDate}
          onClose={() => setRescheduling(null)}
          onSubmit={handleReschedule}
        />
      )}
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
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  cell: { fontSize: 13, color: colors.textPrimary },
  approveButton: { backgroundColor: colors.statusOnTrack, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6 },
  approveText: { color: colors.white, fontSize: 11, fontWeight: "700" },
  rescheduleButton: { borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6 },
  rescheduleText: { color: colors.textPrimary, fontSize: 11, fontWeight: "700" },
  emptyText: { color: colors.textMuted, fontSize: 13, paddingVertical: 20, textAlign: "center" },
  threadList: { width: 260, borderRightWidth: 1, borderRightColor: colors.border },
  threadItem: { paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  threadItemActive: { backgroundColor: colors.brandRedTint },
  threadHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  threadName: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  handoffTag: { backgroundColor: colors.statusAwaitingPartsBg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  handoffText: { fontSize: 10, fontWeight: "700", color: colors.statusAwaitingParts },
  threadReg: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  threadPane: { flex: 1, padding: 20 },
  threadPaneName: { fontSize: 16, fontWeight: "800", color: colors.textPrimary },
  threadPaneReg: { fontSize: 12, color: colors.textSecondary, marginBottom: 16 },
  messages: { gap: 4 },
  bubble: { maxWidth: "70%", borderRadius: 10, padding: 10, marginBottom: 2 },
  bubbleCustomer: { backgroundColor: colors.background, alignSelf: "flex-start" },
  bubbleManager: { backgroundColor: colors.statusCompleteBg, alignSelf: "flex-end" },
  bubbleText: { fontSize: 13, color: colors.textPrimary },
  bubbleTime: { fontSize: 10, color: colors.textMuted, marginTop: 4 },
  deliveryLabel: { fontSize: 10, alignSelf: "flex-end", marginBottom: 10, fontWeight: "600" },
  composeRow: { flexDirection: "row", gap: 8, marginTop: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  composeInput: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  sendButton: { backgroundColor: colors.brandRed, paddingHorizontal: 16, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  sendButtonText: { color: colors.white, fontWeight: "700", fontSize: 13 },
});
