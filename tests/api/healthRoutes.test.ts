import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/server/app.js";

describe("GET /health", () => {
  it("returns service health metadata", async () => {
    const response = await request(createApp()).get("/health").expect(200);

    expect(response.body).toMatchObject({
      status: "ok",
      service: "StellarOps Indexer",
      mockMode: true
    });
    expect(response.body.uptime).toBeTypeOf("number");
  });
});
