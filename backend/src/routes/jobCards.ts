import { Router, Request, Response } from "express";
import { jobCardStore } from "../data";
import {
  computeDefaultEdd,
  getBalanceOutstanding,
  getDaysInSystem,
  getDaysOverdue,
  getElapsedLeadTimeDays,
  JobCard,
  JobCardInput,
} from "../models";
import { DEPARTMENTS, Department } from "../models/types";

export const jobCardsRouter = Router();

/** Attaches the spreadsheet's computed columns (E.L.T, Days In System, Days Overdue, Balance O/S). */
function withComputedFields(card: JobCard) {
  return {
    ...card,
    elapsedLeadTimeDays: getElapsedLeadTimeDays(card),
    daysInSystem: getDaysInSystem(card),
    daysOverdue: getDaysOverdue(card),
    balanceOutstanding: getBalanceOutstanding(card),
  };
}

function isDepartment(value: unknown): value is Department {
  return typeof value === "string" && (DEPARTMENTS as string[]).includes(value);
}

// GET /api/job-cards?department=work_shop
jobCardsRouter.get("/", (req: Request, res: Response) => {
  const { department } = req.query;
  let cards = jobCardStore.list();
  if (department !== undefined) {
    if (!isDepartment(department)) {
      return res.status(400).json({ error: "Invalid department" });
    }
    cards = cards.filter((c) => c.department === department);
  }
  return res.json(cards.map(withComputedFields));
});

// GET /api/job-cards/:id
jobCardsRouter.get("/:id", (req: Request, res: Response) => {
  const card = jobCardStore.get(req.params.id);
  if (!card) return res.status(404).json({ error: "Job card not found" });
  return res.json(withComputedFields(card));
});

// POST /api/job-cards
jobCardsRouter.post("/", (req: Request, res: Response) => {
  const input = req.body as JobCardInput;
  if (!isDepartment(input.department)) {
    return res.status(400).json({ error: "Invalid department" });
  }
  if (!input.customer || !input.jobSummary || !input.jobDate) {
    return res.status(400).json({ error: "customer, jobSummary and jobDate are required" });
  }
  const now = new Date().toISOString();
  const card = jobCardStore.create({
    ...input,
    edd: input.edd ?? computeDefaultEdd(input.jobDate),
    createdAt: now,
    updatedAt: now,
  });
  return res.status(201).json(withComputedFields(card));
});

// PATCH /api/job-cards/:id
jobCardsRouter.patch("/:id", (req: Request, res: Response) => {
  const patch = req.body as Partial<JobCard>;
  const updated = jobCardStore.update(req.params.id, {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  if (!updated) return res.status(404).json({ error: "Job card not found" });
  return res.json(withComputedFields(updated));
});

// DELETE /api/job-cards/:id
jobCardsRouter.delete("/:id", (req: Request, res: Response) => {
  const removed = jobCardStore.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: "Job card not found" });
  return res.status(204).send();
});
