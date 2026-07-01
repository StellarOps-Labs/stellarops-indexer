import { Router } from "express";
import { env } from "../config/env.js";

export const healthRouter = Router();

healthRouter.get("/", (_request, response) => {
  response.json({
    status: "ok",
    service: "StellarOps Indexer",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    mockMode: env.mockMode,
    version: process.env.npm_package_version ?? "1.0.0"
  });
});
