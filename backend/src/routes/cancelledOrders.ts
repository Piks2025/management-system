import { Router, Request, Response } from "express";
import { cancelledOrderStore } from "../data";
import { CancelledOrderInput } from "../models";
import { DEPARTMENTS, Department } from "../models/types";

export const cancelledOrdersRouter = Router();

function isDepartment(value: unknown): value is Department {
  return typeof value === "string" && (DEPARTMENTS as string[]).includes(value);
}

// GET /api/cancelled-orders?department=body_shop
cancelledOrdersRouter.get("/", (req: Request, res: Response) => {
  const { department } = req.query;
  let orders = cancelledOrderStore.list();
  if (department !== undefined) {
    if (!isDepartment(department)) {
      return res.status(400).json({ error: "Invalid department" });
    }
    orders = orders.filter((o) => o.department === department);
  }
  return res.json(orders);
});

// POST /api/cancelled-orders
cancelledOrdersRouter.post("/", (req: Request, res: Response) => {
  const input = req.body as CancelledOrderInput;
  if (!isDepartment(input.department) || !input.jobCardId || !input.cancelledDate) {
    return res.status(400).json({ error: "department, jobCardId and cancelledDate are required" });
  }
  const order = cancelledOrderStore.create({
    ...input,
    createdAt: new Date().toISOString(),
  });
  return res.status(201).json(order);
});

// DELETE /api/cancelled-orders/:id
cancelledOrdersRouter.delete("/:id", (req: Request, res: Response) => {
  const removed = cancelledOrderStore.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: "Cancelled order not found" });
  return res.status(204).send();
});
