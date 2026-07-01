import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp, indexerService } from "../../src/server/app.js";

describe("GET /contributors", () => {
  beforeEach(async () => {
    await indexerService.indexMockData();
  });

  it("returns contributors", async () => {
    const response = await request(createApp()).get("/contributors").expect(200);

    expect(response.body.count).toBeGreaterThan(0);
    expect(response.body.contributors[0]).toHaveProperty("mergedPullRequests");
  });
});
