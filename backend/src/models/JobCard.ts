import { Department, ISODateString, JobStatus, JobType } from "./types";

/**
 * A single job card, as tracked on the "Work Shop", "Body Shop" and
 * "Pump Room" sheets of the source workbook. All three department sheets
 * share this exact schema, so one model covers all three.
 *
 * Default E.D.D. business rule from the spreadsheet: Job Date + 15 days.
 */
export interface JobCard {
  id: string;
  department: Department;

  /** "JOB CARD NUMBER" - manual paper card number, if one was raised. */
  manualJobCardNumber?: string;
  /** "JOB CARD NUMBER" - electronic/system-generated card number. */
  electronicJobCardNumber?: string;

  customer: string;
  vehicleReg?: string;
  vehicleMake?: string;
  jobSummary: string;
  technician?: string;
  jobType: JobType;

  jobDate: ISODateString;
  /** Estimated Delivery Date. Defaults to jobDate + 15 days per the sheet. */
  edd: ISODateString;
  dateClosed?: ISODateString;

  status: JobStatus;

  invoiceDate?: ISODateString;
  invoiceNumber?: string;
  invoiceAmount?: number;
  amountPaid?: number;
  receiptNumber?: string;
  datePaid?: ISODateString;

  managerComment?: string;

  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type JobCardInput = Omit<
  JobCard,
  "id" | "createdAt" | "updatedAt" | "edd"
> & {
  /** Optional override; computed from jobDate when omitted. */
  edd?: ISODateString;
};

/** Balance outstanding = invoice amount less amount paid ("Balance O/S" column). */
export function getBalanceOutstanding(card: JobCard): number | undefined {
  if (card.invoiceAmount === undefined) return undefined;
  return card.invoiceAmount - (card.amountPaid ?? 0);
}

/** "E.L.T" - Estimated Lead Time: days between job date and close (or today if open). */
export function getElapsedLeadTimeDays(card: JobCard, today: Date = new Date()): number {
  const end = card.dateClosed ? new Date(card.dateClosed) : today;
  return diffInDays(new Date(card.jobDate), end);
}

/** "Days In the System" - days since the job was opened. */
export function getDaysInSystem(card: JobCard, today: Date = new Date()): number {
  return diffInDays(new Date(card.jobDate), today);
}

/** "Days Overdue" - days past the E.D.D., zero if not yet due or already closed on time. */
export function getDaysOverdue(card: JobCard, today: Date = new Date()): number {
  const reference = card.dateClosed ? new Date(card.dateClosed) : today;
  return Math.max(0, diffInDays(new Date(card.edd), reference));
}

/** Default E.D.D. rule from the sheet: Job Date + 15 days. */
export function computeDefaultEdd(jobDate: ISODateString): ISODateString {
  const d = new Date(jobDate);
  d.setDate(d.getDate() + 15);
  return d.toISOString().slice(0, 10);
}

function diffInDays(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}
