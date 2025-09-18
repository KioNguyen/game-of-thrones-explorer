import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = (err as any)?.status || 500;
  const code = (err as any)?.code || "INTERNAL_ERROR";
  const message = (err as any)?.message || "Unexpected error";
  res.status(status).json({ ok: false, error: { code, message, status } });
};
