import { ISODateString } from "./types";

/**
 * One WhatsApp conversation with a customer. The bot handles routine
 * replies; `needsHandoff` marks threads where it couldn't answer and a
 * manager should step in (mirrors the "Handoff" tag in the Chat Inbox UI).
 */
export interface ChatThread {
  id: string;
  customerName: string;
  regNo?: string;
  phoneNumber: string;
  needsHandoff: boolean;
  lastMessageAt: ISODateString;
  createdAt: ISODateString;
}

export type ChatThreadInput = Omit<ChatThread, "id" | "lastMessageAt" | "createdAt">;

export interface ChatMessage {
  id: string;
  threadId: string;
  fromCustomer: boolean;
  text: string;
  /** Set once an outbound message is confirmed sent via the WhatsApp API. */
  deliveryStatus: "stored_only" | "sent" | "failed";
  timestamp: ISODateString;
}

export type ChatMessageInput = Omit<ChatMessage, "id" | "timestamp" | "deliveryStatus">;
