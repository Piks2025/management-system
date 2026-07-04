/**
 * Thin wrapper around the Meta WhatsApp Cloud API for outbound sends.
 *
 * Requires WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID (see
 * backend/.env.example). Without them, sendWhatsAppMessage stores the
 * message locally (handled by the caller) and reports "stored_only" so
 * the manager UI can be honest about what actually left the building.
 */

export interface WhatsAppSendResult {
  status: "sent" | "failed" | "not_configured";
  error?: string;
}

export async function sendWhatsAppMessage(
  toPhoneNumber: string,
  text: string
): Promise<WhatsAppSendResult> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!accessToken || !phoneNumberId) {
    return { status: "not_configured" };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: toPhoneNumber,
        type: "text",
        text: { body: text },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      return { status: "failed", error: `WhatsApp API ${res.status}: ${body}` };
    }
    return { status: "sent" };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message : "Unknown error" };
  }
}
