import { Router } from "express";
import { env } from "../config/env.js";
import type { Store } from "../storage/store.js";

export const labelsRouter = (store: Store): Router => {
  const router = Router();
  router.get("/", (_request, response) => {
    const labels = store.getLabels();
    response.json({ labels, count: labels.length, mockMode: env.mockMode });
  });
  return router;
};
