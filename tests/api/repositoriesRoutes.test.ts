import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp, indexerService, store } from "../../src/server/app.js";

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

describe("POST /repositories/import", () => {
  beforeEach(() => {
    store.clear();
  });

  it("returns 201 with a valid owner and name in mock mode", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellarops-labs", name: "stellarops-kit" })
      .expect(201);

    expect(response.body.imported).toBe(true);
    expect(response.body.mockMode).toBe(true);
    expect(response.body.importedAt).toBeDefined();
    expect(response.body.repository).toMatchObject({
      owner: "stellarops-labs",
      name: "stellarops-kit"
    });
  });

  it("returns a well-formed repository for an arbitrary owner/name in mock mode", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellar", name: "stellar-core" })
      .expect(201);

    expect(response.body.imported).toBe(true);
    expect(response.body.repository.owner).toBe("stellar");
    expect(response.body.repository.name).toBe("stellar-core");
    expect(response.body.repository.url).toBe("https://github.com/stellar/stellar-core");
  });

  it("upserts the repository into the store", async () => {
    await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellar", name: "js-stellar-sdk" })
      .expect(201);

    const repos = store.getRepositories();
    expect(repos.some((r) => r.name === "js-stellar-sdk" && r.owner === "stellar")).toBe(true);
  });

  it("does not overwrite existing store data when importing a new repository", async () => {
    await indexerService.indexMockData();
    const before = store.getRepositories().length;

    await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellar", name: "new-repo" })
      .expect(201);

    const after = store.getRepositories().length;
    expect(after).toBeGreaterThanOrEqual(before);
  });

  it("returns 400 when owner is missing", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ name: "stellar-core" })
      .expect(400);

    expect(response.body.error).toMatch(/owner/i);
  });

  it("returns 400 when name is missing", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellar" })
      .expect(400);

    expect(response.body.error).toMatch(/name/i);
  });

  it("returns 400 when owner is an empty string", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ owner: "   ", name: "stellar-core" })
      .expect(400);

    expect(response.body.error).toMatch(/owner/i);
  });

  it("returns 400 when owner contains invalid characters", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellar<org>", name: "stellar-core" })
      .expect(400);

    expect(response.body.error).toMatch(/owner/i);
  });

  it("returns 400 when name contains invalid characters", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({ owner: "stellar", name: "bad repo name!" })
      .expect(400);

    expect(response.body.error).toMatch(/name/i);
  });

  it("returns 400 when body is empty", async () => {
    const response = await request(createApp())
      .post("/repositories/import")
      .send({})
      .expect(400);

    expect(response.body.error).toBeDefined();
  });
});
