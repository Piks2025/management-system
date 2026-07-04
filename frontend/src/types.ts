/**
 * Mirrors the backend models (see /backend/src/models). Kept as plain
 * types on the client so the mobile app has no runtime dependency on
 * the backend package.
 */

export type Department = "work_shop" | "body_shop" | "pump_room";

export const DEPARTMENTS: readonly Department[] = ["work_shop", "body_shop", "pump_room"];

export const DEPARTMENT_LABELS: Record<Department, string> = {
  work_shop: "Work Shop",
  body_shop: "Body Shop",
  pump_room: "Pump Room",
};

export type JobStatus =
  | "on_track"
  | "delayed"
  | "on_hold"
  | "invoiced"
  | "no_invoice"
  | "no_charge"
  | "active"
  | "complete";

export type JobType = "new" | "rework";

export interface JobCard {
  id: string;
  department: Department;
  manualJobCardNumber?: string;
  electronicJobCardNumber?: string;
  customer: string;
  vehicleReg?: string;
  vehicleMake?: string;
  jobSummary: string;
  technician?: string;
  jobType: JobType;
  jobDate: string;
  edd: string;
  dateClosed?: string;
  status: JobStatus;
  invoiceDate?: string;
  invoiceNumber?: string;
  invoiceAmount?: number;
  amountPaid?: number;
  receiptNumber?: string;
  datePaid?: string;
  managerComment?: string;
  createdAt: string;
  updatedAt: string;
  // Computed fields returned by the API
  elapsedLeadTimeDays: number;
  daysInSystem: number;
  daysOverdue: number;
  balanceOutstanding?: number;
}

export type WeekDay = "monday" | "tuesday" | "wednesday" | "thursday" | "friday";

export interface WeeklyPlanEntry {
  id: string;
  weekStarting: string;
  mechanic: string;
  day: WeekDay;
  vehicle?: string;
  jobDate?: string;
  workSummary?: string;
  edd?: string;
  plannedLabourHours?: number;
}

export interface DepartmentSummary {
  department: Department;
  totalJobCards: number;
  active: number;
  complete: number;
  overdue: number;
  balanceOutstanding: number;
}

export interface DashboardSummary {
  generatedAt: string;
  byDepartment: DepartmentSummary[];
  totals: {
    totalJobCards: number;
    overdue: number;
    balanceOutstanding: number;
  };
}

export type BookingStatus = "pending" | "approved" | "rescheduled" | "cancelled";

export interface Booking {
  id: string;
  customerName: string;
  vehicleMake?: string;
  regNo?: string;
  phoneNumber?: string;
  requestedDate: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ChatThread {
  id: string;
  customerName: string;
  regNo?: string;
  phoneNumber: string;
  needsHandoff: boolean;
  lastMessageAt: string;
  createdAt: string;
}

export type ChatDeliveryStatus = "stored_only" | "sent" | "failed";

export interface ChatMessage {
  id: string;
  threadId: string;
  fromCustomer: boolean;
  text: string;
  deliveryStatus: ChatDeliveryStatus;
  timestamp: string;
}

export interface JobsReport {
  from: string;
  to: string;
  totalJobs: number;
  completedJobs: number;
  activeJobs: number;
  delayedJobs: number;
  totalInvoiced: number;
  totalPaid: number;
  totalOutstanding: number;
  jobs: JobCard[];
}
