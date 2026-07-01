import { Router } from "express";
import { env } from "../config/env.js";
import type { Store } from "../storage/store.js";
import type { Contributor, ContributorActivitySummary } from "../types/contributor.js";

const toActivitySummary = (contributor: Contributor): ContributorActivitySummary => {
  const totalActivity =
    contributor.assignedIssues +
    contributor.openPullRequests +
    contributor.mergedPullRequests +
    contributor.completedIssues;

  const completionRate =
    totalActivity === 0 ? 0 : Number((contributor.completedIssues / totalActivity).toFixed(2));

  const reviewWorkload = contributor.assignedIssues + contributor.openPullRequests;

  return { ...contributor, totalActivity, completionRate, reviewWorkload };
};

export const contributorsRouter = (store: Store): Router => {
  const router = Router();

  router.get("/", (_request, response) => {
    const contributors = store.getContributors();
    response.json({ contributors, count: contributors.length, mockMode: env.mockMode });
  });

  router.get("/summary", (_request, response) => {
    const summaries = store.getContributors().map(toActivitySummary);
    response.json({ summaries, count: summaries.length, mockMode: env.mockMode });
  });

  return router;
};