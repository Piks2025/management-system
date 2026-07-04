import { InMemoryStore } from "./store";
import { Booking, CancelledOrder, ChatMessage, ChatThread, JobCard, WeeklyPlanEntry } from "../models";

/** Process-wide singleton stores for this single-tenant deployment. */
export const jobCardStore = new InMemoryStore<JobCard>();
export const cancelledOrderStore = new InMemoryStore<CancelledOrder>();
export const weeklyPlanStore = new InMemoryStore<WeeklyPlanEntry>();
export const bookingStore = new InMemoryStore<Booking>();
export const chatThreadStore = new InMemoryStore<ChatThread>();
export const chatMessageStore = new InMemoryStore<ChatMessage>();
