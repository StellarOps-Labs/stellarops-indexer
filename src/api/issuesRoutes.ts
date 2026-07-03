import { Router } from "express";
import { env } from "../config/env.js";
import type { Store } from "../storage/store.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

const parsePositiveInteger = (value: unknown, fallback: number): number | null => {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
};

export const issuesRouter = (store: Store): Router => {
  const router = Router();

  router.get("/", (request, response) => {
    const page = parsePositiveInteger(request.query.page, DEFAULT_PAGE);
    const limit = parsePositiveInteger(request.query.limit, DEFAULT_LIMIT);
    if (!page || !limit || limit > MAX_LIMIT) {
      response.status(400).json({
        error: `Pagination parameters must be positive integers; limit must be ${MAX_LIMIT} or less`
      });
      return;
    }

    const pageResult = store.getIssuesPage({ page, limit });
    response.json({
      issues: pageResult.items,
      count: pageResult.items.length,
      pagination: {
        page: pageResult.page,
        limit: pageResult.limit,
        total: pageResult.total,
        totalPages: pageResult.totalPages,
        hasNextPage: pageResult.hasNextPage,
        hasPreviousPage: pageResult.hasPreviousPage
      },
      mockMode: env.mockMode
    });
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
