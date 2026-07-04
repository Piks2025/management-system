import { Router } from "express";
import { jobCardsRouter } from "./jobCards";
import { cancelledOrdersRouter } from "./cancelledOrders";
import { weeklyPlanRouter } from "./weeklyPlan";
import { dashboardRouter } from "./dashboard";
import { bookingsRouter } from "./bookings";
import { chatRouter } from "./chat";
import { reportsRouter } from "./reports";

export const apiRouter = Router();

apiRouter.use("/job-cards", jobCardsRouter);
apiRouter.use("/cancelled-orders", cancelledOrdersRouter);
apiRouter.use("/weekly-plan", weeklyPlanRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/bookings", bookingsRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/reports", reportsRouter);
