import { Department, ISODateString } from "./types";

/**
 * Entry from the "CANCELLED ORDERS" sub-table present at the bottom of
 * each department sheet. References the job card it cancels.
 */
export interface CancelledOrder {
  id: string;
  department: Department;
  jobCardId: string;
  reason?: string;
  cancelledDate: ISODateString;
  createdAt: ISODateString;
}

export type CancelledOrderInput = Omit<CancelledOrder, "id" | "createdAt">;
