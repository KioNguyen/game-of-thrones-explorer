import type { ApiError, ApiSuccess } from "../types";
import { Character } from "../types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, { ...init });
  const json = await res.json();
  if (!res.ok || json.ok === false) {
    const err = (json as ApiError).error ?? {
      code: "HTTP_ERROR",
      message: res.statusText,
      status: res.status,
    };
    throw new Error(`${err.code}: ${err.message}`);
  }
  return (json as ApiSuccess<T>).data;
}

export const api = {
  listCharacters: (q: string, page = 1, pageSize = 24): Promise<Character[]> =>
    request(
      `/characters?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}`
    ),
  getCharacter: (id: number): Promise<Character> =>
    request(`/characters/${id}`),
};
