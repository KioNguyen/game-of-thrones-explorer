import type { Request, Response } from "express";
import { Router } from "express";
import { cacheGet, cacheSet } from "../lib/cache";
import { http, toApiError } from "../lib/http";
import type {
  ApiError,
  ApiSuccess,
  Character,
  UpstreamCharacter,
} from "../types";

const router = Router();

function normalize(c: UpstreamCharacter): Character {
  return {
    id: c.id,
    name: c.fullName || `${c.firstName} ${c.lastName}`.trim(),
    title: c.title || "",
    family: c.family || "",
    imageUrl: c.imageUrl || "",
  };
}

router.get(
  "/",
  async (req: Request, res: Response<ApiSuccess<Character[]> | ApiError>) => {
    const q = (req.query.q as string)?.toLowerCase()?.trim();
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(
      50,
      Math.max(1, Number(req.query.pageSize || 24))
    );

    const cacheKey = `allCharacters_page${page}_pageSize${pageSize}_q${
      q || ""
    }`;
    try {
      let upstream: UpstreamCharacter[] | undefined = await cacheGet(cacheKey);
      if (!upstream) {
        const r = await http.get<UpstreamCharacter[]>("/Characters");
        upstream = r.data;
        await cacheSet(cacheKey, upstream);
      }

      let list = upstream.map(normalize);
      if (q) list = list.filter((c) => c.name.toLowerCase().includes(q));

      const total = list.length;
      const start = (page - 1) * pageSize;
      const data = list.slice(start, start + pageSize);

      res.setHeader("x-total-count", String(total));
      res.setHeader("x-page", String(page));
      res.setHeader("x-page-size", String(pageSize));
      res.json({ ok: true, data: data }).status(200).end();
      // include pagination meta via headers to keep body typed
    } catch (e) {
      return res.status(502).json(toApiError(e));
    }
  }
);

router.get(
  "/:id",
  async (req: Request, res: Response<ApiSuccess<Character> | ApiError>) => {
    try {
      const id = Number(req.params.id);
      const cacheKey = `character:${id}`;
      let c: UpstreamCharacter | undefined = await cacheGet(cacheKey);
      if (!c) {
        const r = await http.get<UpstreamCharacter>(`/Characters/${id}`);
        c = r.data;
        await cacheSet(cacheKey, c);
      }
      res.json({ ok: true, data: normalize(c) });
    } catch (e) {
      return res.status(502).json(toApiError(e));
    }
  }
);

export default router;
