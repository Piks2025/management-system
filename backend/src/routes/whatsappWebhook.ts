import { Router, Request, Response } from "express";
import { chatMessageStore, chatThreadStore } from "../data";

export const whatsappWebhookRouter = Router();

/**
 * Meta WhatsApp Cloud API webhook verification handshake. Configure this
 * URL in the Meta App dashboard along with WHATSAPP_VERIFY_TOKEN (see
 * backend/.env.example) - Meta calls this once to confirm ownership.
 */
whatsappWebhookRouter.get("/", (req: Request, res: Response) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.status(403).send("Verification failed");
});

interface WhatsAppInboundPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        contacts?: Array<{ profile?: { name?: string }; wa_id?: string }>;
        messages?: Array<{ from: string; text?: { body?: string } }>;
      };
    }>;
  }>;
}

/**
 * Receives inbound customer messages from the WhatsApp Cloud API.
 * Every inbound message lands in an existing or new ChatThread and marks
 * it as needing manager handoff, since this deployment has no bot logic
 * to auto-answer routine questions yet.
 */
whatsappWebhookRouter.post("/", (req: Request, res: Response) => {
  const payload = req.body as WhatsAppInboundPayload;
  const now = new Date().toISOString();

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      const contact = value?.contacts?.[0];
      for (const inbound of value?.messages ?? []) {
        const phoneNumber = inbound.from;
        const text = inbound.text?.body ?? "";

        let thread = chatThreadStore.list().find((t) => t.phoneNumber === phoneNumber);
        if (!thread) {
          thread = chatThreadStore.create({
            customerName: contact?.profile?.name ?? phoneNumber,
            phoneNumber,
            needsHandoff: true,
            lastMessageAt: now,
            createdAt: now,
          });
        } else {
          chatThreadStore.update(thread.id, { needsHandoff: true, lastMessageAt: now });
        }

        chatMessageStore.create({
          threadId: thread.id,
          fromCustomer: true,
          text,
          deliveryStatus: "sent",
          timestamp: now,
        });
      }
    }
  }

  return res.status(200).send("EVENT_RECEIVED");
});
