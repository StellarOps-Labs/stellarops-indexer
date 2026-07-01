import { Router } from "express";
import { env } from "../config/env.js";
import type { Store } from "../storage/store.js";

export const contributorsRouter = (store: Store): Router => {
  const router = Router();
  router.get("/", (_request, response) => {
    const contributors = store.getContributors();
    response.json({ contributors, count: contributors.length, mockMode: env.mockMode });
  });
  return router;
};
