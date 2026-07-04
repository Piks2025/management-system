import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { apiRouter } from "./routes";
import { whatsappWebhookRouter } from "./routes/whatsappWebhook";

dotenv.config();

const app = express();
const port = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", apiRouter);
app.use("/webhooks/whatsapp", whatsappWebhookRouter);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Mr. Cruiser backend listening on port ${port}`);
});
