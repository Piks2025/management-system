import { Router, Request, Response } from "express";
import { chatMessageStore, chatThreadStore } from "../data";
import { sendWhatsAppMessage } from "../services/whatsapp";
import { ChatMessage } from "../models";

export const chatRouter = Router();

// GET /api/chat/threads
chatRouter.get("/threads", (_req: Request, res: Response) => {
  const threads = chatThreadStore
    .list()
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  return res.json(threads);
});

// GET /api/chat/threads/:id/messages
chatRouter.get("/threads/:id/messages", (req: Request, res: Response) => {
  const thread = chatThreadStore.get(req.params.id);
  if (!thread) return res.status(404).json({ error: "Thread not found" });
  const messages = chatMessageStore
    .list()
    .filter((m) => m.threadId === req.params.id)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  return res.json(messages);
});

// POST /api/chat/threads/:id/messages  { text } - manager reply
chatRouter.post("/threads/:id/messages", async (req: Request, res: Response) => {
  const thread = chatThreadStore.get(req.params.id);
  if (!thread) return res.status(404).json({ error: "Thread not found" });

  const { text } = req.body as { text?: string };
  if (!text) return res.status(400).json({ error: "text is required" });

  const sendResult = await sendWhatsAppMessage(thread.phoneNumber, text);
  const deliveryStatus: ChatMessage["deliveryStatus"] =
    sendResult.status === "sent" ? "sent" : sendResult.status === "failed" ? "failed" : "stored_only";

  const now = new Date().toISOString();
  const message = chatMessageStore.create({
    threadId: thread.id,
    fromCustomer: false,
    text,
    deliveryStatus,
    timestamp: now,
  });

  chatThreadStore.update(thread.id, { lastMessageAt: now, needsHandoff: false });

  return res.status(201).json({ message, whatsapp: sendResult });
});
