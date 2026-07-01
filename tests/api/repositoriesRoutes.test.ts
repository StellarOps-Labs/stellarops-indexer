import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp, indexerService } from "../../src/server/app.js";

describe("GET /repositories", () => {
  beforeEach(async () => {
    await indexerService.indexMockData();
  });

  it("returns indexed repositories", async () => {
    const response = await request(createApp()).get("/repositories").expect(200);

    expect(response.body.count).toBeGreaterThan(0);
    expect(response.body.repositories[0]).toHaveProperty("readinessScore");
  });
});
