import { Router } from "express";
import { env } from "../config/env.js";
import type { Store } from "../storage/store.js";

export const issuesRouter = (store: Store): Router => {
  const router = Router();

  router.get("/", (_request, response) => {
    const issues = store.getIssues();
    response.json({ issues, count: issues.length, mockMode: env.mockMode });
  });

  router.get("/:id", (request, response) => {
    const issue = store.getIssueById(request.params.id);
    if (!issue) {
      response.status(404).json({ error: "Issue not found" });
      return;
    }
    response.json({ issue, mockMode: env.mockMode });
  });

  return router;
};
