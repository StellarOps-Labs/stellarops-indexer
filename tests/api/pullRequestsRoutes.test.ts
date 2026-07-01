import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp, indexerService } from "../../src/server/app.js";

describe("GET /pull-requests", () => {
  beforeEach(async () => {
    await indexerService.indexMockData();
  });

  it("returns pull requests", async () => {
    const response = await request(createApp()).get("/pull-requests").expect(200);

    expect(response.body.count).toBeGreaterThan(0);
    expect(response.body.pullRequests[0]).toHaveProperty("reviewStatus");
  });
});
