import { ISODateString } from "./types";

/**
 * A booking request captured by the WhatsApp bot (see the "Pending Bookings"
 * table in the manager dashboard). Distinct from JobCard: a booking is a
 * request for work; once approved it's the manager's job to open a real
 * JobCard for it (that hand-off is a manual step, not automated here).
 */
export type BookingStatus = "pending" | "approved" | "rescheduled" | "cancelled";

export interface Booking {
  id: string;
  customerName: string;
  vehicleMake?: string;
  regNo?: string;
  /** E.164-ish phone number used to reach the customer on WhatsApp. */
  phoneNumber?: string;
  requestedDate: ISODateString;
  status: BookingStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type BookingInput = Omit<Booking, "id" | "status" | "createdAt" | "updatedAt">;
