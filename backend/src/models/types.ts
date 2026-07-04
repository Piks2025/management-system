/**
 * Shared enums and value types used across the Mr. Cruiser data models.
 * Kept in one file so the multi-tenant refactor can extend these without
 * touching every model file individually.
 */

/** The three job-card departments defined in the Excel source workbook. */
export type Department = "work_shop" | "body_shop" | "pump_room";

export const DEPARTMENTS: readonly Department[] = [
  "work_shop",
  "body_shop",
  "pump_room",
];

/** Mirrors the "Job Status Key" legend present on every department sheet. */
export type JobStatus =
  | "on_track"
  | "delayed"
  | "on_hold"
  | "invoiced"
  | "no_invoice"
  | "no_charge"
  | "active"
  | "complete";

/** "Job Type: New Rework" column. */
export type JobType = "new" | "rework";

/** ISO-8601 date string (yyyy-mm-dd), used instead of Date for JSON transport. */
export type ISODateString = string;
