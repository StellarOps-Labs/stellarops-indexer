import cors from "cors";
import express from "express";
import { contributorsRouter } from "../api/contributorsRoutes.js";
import { healthRouter } from "../api/healthRoutes.js";
import { issuesRouter } from "../api/issuesRoutes.js";
import { labelsRouter } from "../api/labelsRoutes.js";
import { pullRequestsRouter } from "../api/pullRequestsRoutes.js";
import { repositoriesRouter } from "../api/repositoriesRoutes.js";
import { env } from "../config/env.js";
import { IndexerService } from "../indexer/indexerService.js";
import { MockGithubAdapter } from "../indexer/mockGithubAdapter.js";
import { MemoryStore } from "../storage/memoryStore.js";

export const store = new MemoryStore();
export const indexerService = new IndexerService(new MockGithubAdapter(), store);

export const createApp = () => {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use("/health", healthRouter);
  app.use("/repositories", repositoriesRouter(store));
  app.use("/issues", issuesRouter(store));
  app.use("/pull-requests", pullRequestsRouter(store));
  app.use("/labels", labelsRouter(store));
  app.use("/contributors", contributorsRouter(store));

  app.post("/index/mock", async (_request, response, next) => {
    try {
      const summary = await indexerService.indexMockData();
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
