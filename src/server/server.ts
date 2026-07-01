import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
import { createApp, indexerService } from "./app.js";

const app = createApp();

// TODO: add webhook support
// TODO: add repository import endpoint
// TODO: add integration with StellarOps Board
// TODO: add Docker setup

await indexerService.indexMockData();

app.listen(env.port, () => {
  logger.info(`StellarOps Indexer listening on port ${env.port}`);
});
