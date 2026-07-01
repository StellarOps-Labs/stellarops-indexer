import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp, indexerService } from "../../src/server/app.js";

describe("GET /labels", () => {
  beforeEach(async () => {
    await indexerService.indexMockData();
  });

  it("returns labels", async () => {
    const response = await request(createApp()).get("/labels").expect(200);

    expect(response.body.count).toBeGreaterThan(0);
    expect(response.body.labels[0]).toHaveProperty("category");
  });
});
