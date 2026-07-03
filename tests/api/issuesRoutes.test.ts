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
    expect(response.body.pagination).toMatchObject({
      page: 1,
      limit: 25,
      total: response.body.count,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false
    });
    expect(response.body.issues.map((issue: { title: string }) => issue.title)).toContain("Add wallet connection error state");
  });

  it("returns a requested page of indexed issues with pagination metadata", async () => {
    const response = await request(createApp()).get("/issues?page=2&limit=2").expect(200);

    expect(response.body.count).toBe(2);
    expect(response.body.issues.map((issue: { id: string }) => issue.id)).toEqual(["issue-3", "issue-4"]);
    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: true
    });
  });

  it("rejects invalid pagination parameters", async () => {
    await request(createApp()).get("/issues?page=0&limit=2").expect(400);
    await request(createApp()).get("/issues?page=1&limit=101").expect(400);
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
