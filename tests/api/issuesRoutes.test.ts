import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp, indexerService } from "../../src/server/app.js";

describe("issues routes", () => {
  beforeEach(async () => {
    await indexerService.indexMockData();
  });

  it("returns indexed issues", async () => {
    const response = await request(createApp()).get("/issues").expect(200);

    expect(response.body.count).toBeGreaterThan(0);
    expect(response.body.issues.map((issue: { title: string }) => issue.title)).toContain("Add wallet connection error state");
  });

  it("returns one issue by id", async () => {
    const response = await request(createApp()).get("/issues/issue-1").expect(200);

    expect(response.body.issue.number).toBe(101);
  });

  it("returns 404 for missing issue", async () => {
    await request(createApp()).get("/issues/missing").expect(404);
  });

  it("refreshes mock data", async () => {
    const response = await request(createApp()).post("/index/mock").expect(200);

    expect(response.body.summary.issues).toBeGreaterThan(0);
  });
});
