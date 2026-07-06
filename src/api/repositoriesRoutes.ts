import { Router } from "express";
import { env } from "../config/env.js";
import type { IndexerService } from "../indexer/indexerService.js";
import type { Store } from "../storage/store.js";

/** Pattern for a valid GitHub owner or repository name. */
const GITHUB_NAME_RE = /^[a-zA-Z0-9_.-]+$/;

export const repositoriesRouter = (store: Store, indexerService: IndexerService): Router => {
  const router = Router();

  /**
   * GET /repositories
   *
   * Returns all repositories currently held in the in-memory store.
   */
  router.get("/", (_request, response) => {
    const repositories = store.getRepositories();
    response.json({ repositories, count: repositories.length, mockMode: env.mockMode });
  });

  /**
   * POST /repositories/import
   *
   * Accepts a `{ owner, name }` body and imports that repository into the
   * store via the indexer service. Existing store data is preserved — only
   * the targeted repository is added or updated.
   *
   * In mock mode the adapter returns its fixed dataset; when no exact match
   * for the requested `owner/name` is found, the first mock repository is
   * returned with the requested identifiers overlaid.
   *
   * @returns 201 with an `ImportRepositoryResult` on success.
   * @returns 400 with a descriptive `error` message on validation failure.
   */
  router.post("/import", async (request, response, next) => {
    try {
      const { owner, name } = request.body as { owner?: unknown; name?: unknown };

      if (!owner || typeof owner !== "string" || owner.trim() === "") {
        response.status(400).json({
          error: "Missing required field: owner must be a non-empty string."
        });
        return;
      }

      if (!name || typeof name !== "string" || name.trim() === "") {
        response.status(400).json({
          error: "Missing required field: name must be a non-empty string."
        });
        return;
      }

      if (!GITHUB_NAME_RE.test(owner.trim())) {
        response.status(400).json({
          error:
            "Invalid owner: must contain only alphanumeric characters, hyphens, underscores, or dots."
        });
        return;
      }

      if (!GITHUB_NAME_RE.test(name.trim())) {
        response.status(400).json({
          error:
            "Invalid name: must contain only alphanumeric characters, hyphens, underscores, or dots."
        });
        return;
      }

      const result = await indexerService.importRepository(owner.trim(), name.trim());
      response.status(201).json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
};
