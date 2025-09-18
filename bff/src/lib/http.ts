import axios, { AxiosError } from "axios";
import type { ApiError } from "../types";

const baseURL = process.env.THRONES_API_BASE || "https://thronesapi.com/api/v2";
export const http = axios.create({ baseURL, timeout: 10000 });

export function toApiError(
  e: unknown,
  fallbackCode = "UPSTREAM_ERROR",
  fallbackMessage = "Upstream request failed"
): ApiError {
  const ax = e as AxiosError;
  const status = ax.response?.status ?? 502;
  const message =
    (ax.response?.data as any)?.message || ax.message || fallbackMessage;
  return { ok: false, error: { code: fallbackCode, message, status } };
}
