import { Router, Request, Response } from "express";
import { weeklyPlanStore } from "../data";
import { WeeklyPlanEntryInput, WEEK_DAYS } from "../models";

export const weeklyPlanRouter = Router();

// GET /api/weekly-plan?weekStarting=2026-07-06
weeklyPlanRouter.get("/", (req: Request, res: Response) => {
  const { weekStarting } = req.query;
  let entries = weeklyPlanStore.list();
  if (weekStarting !== undefined) {
    entries = entries.filter((e) => e.weekStarting === weekStarting);
  }
  return res.json(entries);
});

// POST /api/weekly-plan
weeklyPlanRouter.post("/", (req: Request, res: Response) => {
  const input = req.body as WeeklyPlanEntryInput;
  if (!input.mechanic || !input.weekStarting || !input.day) {
    return res.status(400).json({ error: "mechanic, weekStarting and day are required" });
  }
  if (!(WEEK_DAYS as string[]).includes(input.day)) {
    return res.status(400).json({ error: "Invalid day" });
  }
  const now = new Date().toISOString();
  const entry = weeklyPlanStore.create({ ...input, createdAt: now, updatedAt: now });
  return res.status(201).json(entry);
});

// PATCH /api/weekly-plan/:id
weeklyPlanRouter.patch("/:id", (req: Request, res: Response) => {
  const patch = req.body as Partial<WeeklyPlanEntryInput>;
  const updated = weeklyPlanStore.update(req.params.id, {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  if (!updated) return res.status(404).json({ error: "Weekly plan entry not found" });
  return res.json(updated);
});

// DELETE /api/weekly-plan/:id
weeklyPlanRouter.delete("/:id", (req: Request, res: Response) => {
  const removed = weeklyPlanStore.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: "Weekly plan entry not found" });
  return res.status(204).send();
});
