import {
  Booking,
  ChatMessage,
  ChatThread,
  DashboardSummary,
  Department,
  JobCard,
  JobsReport,
  WeeklyPlanEntry,
} from "../types";

/**
 * Single-tenant deployment: one backend base URL for the whole app.
 * Override via EXPO_PUBLIC_API_URL when running against a non-local backend.
 */
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${path} failed: ${res.status} ${body}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getDashboardSummary: () => request<DashboardSummary>("/dashboard/summary"),

  listJobCards: (department?: Department) =>
    request<JobCard[]>(`/job-cards${department ? `?department=${department}` : ""}`),

  getJobCard: (id: string) => request<JobCard>(`/job-cards/${id}`),

  createJobCard: (input: {
    department: Department;
    customer: string;
    vehicleReg?: string;
    vehicleMake?: string;
    jobSummary: string;
    jobType: "new" | "rework";
    jobDate: string;
    status: JobCard["status"];
    technician?: string;
  }) => request<JobCard>("/job-cards", { method: "POST", body: JSON.stringify(input) }),

  updateJobCard: (id: string, patch: Partial<JobCard>) =>
    request<JobCard>(`/job-cards/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),

  listWeeklyPlan: (weekStarting?: string) =>
    request<WeeklyPlanEntry[]>(`/weekly-plan${weekStarting ? `?weekStarting=${weekStarting}` : ""}`),

  listBookings: (status?: Booking["status"]) =>
    request<Booking[]>(`/bookings${status ? `?status=${status}` : ""}`),

  approveBooking: (id: string) => request<Booking>(`/bookings/${id}/approve`, { method: "PATCH" }),

  rescheduleBooking: (id: string, requestedDate: string) =>
    request<Booking>(`/bookings/${id}/reschedule`, {
      method: "PATCH",
      body: JSON.stringify({ requestedDate }),
    }),

  listChatThreads: () => request<ChatThread[]>("/chat/threads"),

  listChatMessages: (threadId: string) => request<ChatMessage[]>(`/chat/threads/${threadId}/messages`),

  sendChatMessage: (threadId: string, text: string) =>
    request<{ message: ChatMessage; whatsapp: { status: string; error?: string } }>(
      `/chat/threads/${threadId}/messages`,
      { method: "POST", body: JSON.stringify({ text }) }
    ),

  getJobsReport: (from: string, to: string) =>
    request<JobsReport>(`/reports/jobs?from=${from}&to=${to}`),

  /** Web-only: triggers a browser download of the CSV report. */
  downloadJobsReportCsv: (from: string, to: string) => {
    const url = `${API_BASE_URL}/reports/jobs?from=${from}&to=${to}&format=csv`;
    if (typeof document !== "undefined") {
      const link = document.createElement("a");
      link.href = url;
      link.download = `job-report-${from}-to-${to}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  },
};
