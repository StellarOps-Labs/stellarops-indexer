import cors from "cors";
import express from "express";
import { contributorsRouter } from "../api/contributorsRoutes.js";
import { healthRouter } from "../api/healthRoutes.js";
import { issuesRouter } from "../api/issuesRoutes.js";
import { labelsRouter } from "../api/labelsRoutes.js";
import { pullRequestsRouter } from "../api/pullRequestsRoutes.js";
import { repositoriesRouter } from "../api/repositoriesRoutes.js";
import { env, validateLiveMode } from "../config/env.js";
import type { GithubAdapter } from "../indexer/githubAdapter.js";
import { IndexerService } from "../indexer/indexerService.js";
import { MockGithubAdapter } from "../indexer/mockGithubAdapter.js";
import { RealGithubAdapter } from "../indexer/realGithubAdapter.js";
import { MemoryStore } from "../storage/memoryStore.js";

/**
 * Select the appropriate adapter based on the `STELLAROPS_INDEXER_MOCK_MODE`
 * environment variable. Defaults to mock mode for local development so that
 * no GitHub token is required out of the box.
 *
 * Set `STELLAROPS_INDEXER_MOCK_MODE=false` (and provide a valid
 * `GITHUB_TOKEN`) to switch to live GitHub API indexing.
 */
function createAdapter(): GithubAdapter {
  if (env.mockMode) {
    return new MockGithubAdapter();
  }
  validateLiveMode();
  return new RealGithubAdapter(
    env.githubOwner,
    env.githubRepository,
    env.githubToken,
    env.githubApiBaseUrl
  );
}

export const store = new MemoryStore();
export const indexerService = new IndexerService(createAdapter(), store);

export const createApp = () => {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use("/health", healthRouter);
  app.use("/repositories", repositoriesRouter(store, indexerService));
  app.use("/issues", issuesRouter(store));
  app.use("/pull-requests", pullRequestsRouter(store));
  app.use("/labels", labelsRouter(store));
  app.use("/contributors", contributorsRouter(store));

  /**
   * POST /index
   *
   * Triggers a full index run using whichever adapter was selected at startup
   * (mock or live). Returns an {@link IndexSummary} and the current mode.
   */
  app.post("/index", async (_request, response, next) => {
    try {
      const summary = await indexerService.indexData();
      response.json({ summary, mockMode: env.mockMode });
    } catch (error) {
      next(error);
    }
  });

  /**
   * POST /index/mock
   *
   * Stable alias for `POST /index`. Kept for backward compatibility with
   * clients that already call this endpoint.
   *
   * @deprecated Prefer `POST /index`.
   */
  app.post("/index/mock", async (_request, response, next) => {
    try {
      const summary = await indexerService.indexData();
      response.json({ summary, mockMode: env.mockMode });
    } catch (error) {
      next(error);
    }
  });

  app.use((_request, response) => {
    response.status(404).json({ error: "Route not found" });
  });

  return app;
};
