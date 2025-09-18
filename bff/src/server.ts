import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import characters from "./routes/characters";
import { errorHandler } from "./middleware/error";
import { notFound } from "./middleware/notFound";
import { rateLimit } from "./lib/rateLimit";

export function buildServer() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: true }));
  app.use(express.json());
  app.use(morgan("dev"));

  const rateLimitMax = Number(process.env.RATE_LIMIT_MAX) || 60;
  const rateLimitWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000;
  console.log(
    `Rate limiting: max ${rateLimitMax} requests per ${rateLimitWindowMs}ms`
  );

  app.get("/health", (_req, res) =>
    res.json({ ok: true, data: { status: "healthy" } })
  );
  app.use(
    "/characters",
    rateLimit({ windowMs: rateLimitWindowMs, max: rateLimitMax }),
    characters
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
