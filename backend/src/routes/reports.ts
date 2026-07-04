import { Router, Request, Response } from "express";
import { jobCardStore } from "../data";
import { getBalanceOutstanding, getDaysOverdue, JobCard } from "../models";

export const reportsRouter = Router();

interface JobsReport {
  from: string;
  to: string;
  totalJobs: number;
  completedJobs: number;
  activeJobs: number;
  delayedJobs: number;
  totalInvoiced: number;
  totalPaid: number;
  totalOutstanding: number;
  jobs: Array<JobCard & { daysOverdue: number; balanceOutstanding?: number }>;
}

function buildReport(from: string, to: string): JobsReport {
  const jobs = jobCardStore.list().filter((c) => c.jobDate >= from && c.jobDate <= to);

  const enriched = jobs.map((c) => ({
    ...c,
    daysOverdue: getDaysOverdue(c),
    balanceOutstanding: getBalanceOutstanding(c),
  }));

  return {
    from,
    to,
    totalJobs: jobs.length,
    completedJobs: jobs.filter((c) => c.status === "complete").length,
    activeJobs: jobs.filter((c) => c.status === "active" || c.status === "on_track").length,
    delayedJobs: jobs.filter((c) => c.status === "delayed").length,
    totalInvoiced: jobs.reduce((sum, c) => sum + (c.invoiceAmount ?? 0), 0),
    totalPaid: jobs.reduce((sum, c) => sum + (c.amountPaid ?? 0), 0),
    totalOutstanding: enriched.reduce((sum, c) => sum + (c.balanceOutstanding ?? 0), 0),
    jobs: enriched,
  };
}

function toCsv(report: JobsReport): string {
  const header = [
    "Reg No",
    "Customer",
    "Job Type",
    "Job Date",
    "EDD",
    "Status",
    "Technician",
    "Days Overdue",
    "Invoice Amount",
    "Amount Paid",
    "Balance Outstanding",
  ];
  const rows = report.jobs.map((c) => [
    c.vehicleReg ?? "",
    c.customer,
    c.jobType,
    c.jobDate,
    c.edd,
    c.status,
    c.technician ?? "",
    String(c.daysOverdue),
    String(c.invoiceAmount ?? ""),
    String(c.amountPaid ?? ""),
    String(c.balanceOutstanding ?? ""),
  ]);
  const escape = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [header, ...rows].map((row) => row.map(escape).join(",")).join("\n");
}

// GET /api/reports/jobs?from=YYYY-MM-DD&to=YYYY-MM-DD&format=csv
reportsRouter.get("/jobs", (req: Request, res: Response) => {
  const { from, to, format } = req.query as { from?: string; to?: string; format?: string };
  if (!from || !to) {
    return res.status(400).json({ error: "from and to (YYYY-MM-DD) are required" });
  }

  const report = buildReport(from, to);

  if (format === "csv") {
    const csv = toCsv(report);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="job-report-${from}-to-${to}.csv"`);
    return res.send(csv);
  }

  return res.json(report);
});
