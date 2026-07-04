import { Router, Request, Response } from "express";
import { jobCardStore } from "../data";
import { getBalanceOutstanding, getDaysOverdue } from "../models";
import { DEPARTMENTS, Department } from "../models/types";

export const dashboardRouter = Router();

interface DepartmentSummary {
  department: Department;
  totalJobCards: number;
  active: number;
  complete: number;
  overdue: number;
  balanceOutstanding: number;
}

// GET /api/dashboard/summary
dashboardRouter.get("/summary", (_req: Request, res: Response) => {
  const cards = jobCardStore.list();

  const byDepartment: DepartmentSummary[] = DEPARTMENTS.map((department) => {
    const deptCards = cards.filter((c) => c.department === department);
    return {
      department,
      totalJobCards: deptCards.length,
      active: deptCards.filter((c) => c.status === "active" || c.status === "on_track").length,
      complete: deptCards.filter((c) => c.status === "complete").length,
      overdue: deptCards.filter((c) => getDaysOverdue(c) > 0).length,
      balanceOutstanding: deptCards.reduce(
        (sum, c) => sum + (getBalanceOutstanding(c) ?? 0),
        0
      ),
    };
  });

  res.json({
    generatedAt: new Date().toISOString(),
    byDepartment,
    totals: {
      totalJobCards: cards.length,
      overdue: cards.filter((c) => getDaysOverdue(c) > 0).length,
      balanceOutstanding: byDepartment.reduce((sum, d) => sum + d.balanceOutstanding, 0),
    },
  });
});
