import { Router, Request, Response } from "express";
import { bookingStore } from "../data";
import { Booking, BookingInput, BookingStatus } from "../models";

export const bookingsRouter = Router();

// GET /api/bookings?status=pending
bookingsRouter.get("/", (req: Request, res: Response) => {
  const { status } = req.query;
  let bookings = bookingStore.list();
  if (status !== undefined) {
    bookings = bookings.filter((b) => b.status === status);
  }
  return res.json(bookings.sort((a, b) => a.requestedDate.localeCompare(b.requestedDate)));
});

// POST /api/bookings - typically created by the WhatsApp webhook, but also usable for manual entry
bookingsRouter.post("/", (req: Request, res: Response) => {
  const input = req.body as BookingInput;
  if (!input.customerName || !input.requestedDate) {
    return res.status(400).json({ error: "customerName and requestedDate are required" });
  }
  const now = new Date().toISOString();
  const booking = bookingStore.create({
    ...input,
    status: "pending" as BookingStatus,
    createdAt: now,
    updatedAt: now,
  });
  return res.status(201).json(booking);
});

// PATCH /api/bookings/:id/approve
bookingsRouter.patch("/:id/approve", (req: Request, res: Response) => {
  const updated = bookingStore.update(req.params.id, {
    status: "approved",
    updatedAt: new Date().toISOString(),
  } as Partial<Booking>);
  if (!updated) return res.status(404).json({ error: "Booking not found" });
  return res.json(updated);
});

// PATCH /api/bookings/:id/reschedule  { requestedDate }
bookingsRouter.patch("/:id/reschedule", (req: Request, res: Response) => {
  const { requestedDate } = req.body as { requestedDate?: string };
  if (!requestedDate) {
    return res.status(400).json({ error: "requestedDate is required" });
  }
  const updated = bookingStore.update(req.params.id, {
    requestedDate,
    status: "rescheduled",
    updatedAt: new Date().toISOString(),
  } as Partial<Booking>);
  if (!updated) return res.status(404).json({ error: "Booking not found" });
  return res.json(updated);
});
