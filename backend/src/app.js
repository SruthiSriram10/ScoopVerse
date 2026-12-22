import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { rateLimit } from "express-rate-limit";
import { config } from "./config.js";
import { pool } from "./db.js";
import { HttpError, wrap } from "./http.js";

import auth from "./routes/auth.js";
import flavours from "./routes/flavours.js";
import lab from "./routes/lab.js";
import recipes from "./routes/recipes.js";
import orders from "./routes/orders.js";
import inventory from "./routes/inventory.js";
import community from "./routes/community.js";
import analytics from "./routes/analytics.js";

export const app = express();

app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.clientOrigin }));
app.use(compression());
app.use(express.json({ limit: "4mb" })); // flavour images can be data URIs

if (!config.isTest) {
  app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false,
    message: { error: "Too many attempts. Try again in a few minutes." } }));
  app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false,
    message: { error: "Slow down a little and try again." } }));
}

app.get("/api/health", wrap(async (_req, res) => {
  await pool.query("SELECT 1");
  res.json({ ok: true, db: "connected" });
}));

app.use("/api/auth", auth);
app.use("/api/flavours", flavours);
app.use("/api/lab", lab);
app.use("/api/recipes", recipes);
app.use("/api/orders", orders);
app.use("/api/inventory", inventory);
app.use("/api/analytics", analytics);
app.use("/api", community); // /mystery, /ratings, /leaderboard

app.use("/api", (_req, _res, next) => next(new HttpError(404, "Route not found.")));

// Every error leaves as { error: "message" } so the frontend can show it directly.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body." });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large." });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong on our side." : err.message });
});
