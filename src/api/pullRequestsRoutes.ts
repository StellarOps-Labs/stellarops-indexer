import { Router } from "express";
import { env } from "../config/env.js";
import type { Store } from "../storage/store.js";

export const pullRequestsRouter = (store: Store): Router => {
  const router = Router();
  router.get("/", (_request, response) => {
    const pullRequests = store.getPullRequests();
    response.json({ pullRequests, count: pullRequests.length, mockMode: env.mockMode });
  });
  return router;
};
