import { ISODateString } from "./types";

/** Monday-Friday, matching the "WORKSHOP WEEKLY PLAN" sheet columns. */
export type WeekDay = "monday" | "tuesday" | "wednesday" | "thursday" | "friday";

export const WEEK_DAYS: readonly WeekDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

/**
 * One mechanic's job assignment for a given day of the working week.
 * Mirrors the "MECHANIC / Vehicle / Job Date / Work Summary / EDD /
 * Planned Labour Hrs" block from the Weekly Plan sheet.
 *
 * Note: the unrelated plastic-bag manufacturing block (Product, Quantity
 * Ordered/Expected, Printing, Bagmaking, Raw Material Requirements) found
 * on that sheet was excluded as out-of-scope leftover data.
 */
export interface WeeklyPlanEntry {
  id: string;
  weekStarting: ISODateString;
  mechanic: string;
  day: WeekDay;
  vehicle?: string;
  jobDate?: ISODateString;
  workSummary?: string;
  edd?: ISODateString;
  plannedLabourHours?: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type WeeklyPlanEntryInput = Omit<
  WeeklyPlanEntry,
  "id" | "createdAt" | "updatedAt"
>;
