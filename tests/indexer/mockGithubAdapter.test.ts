import { describe, expect, it } from "vitest";
import { MockGithubAdapter } from "../../src/indexer/mockGithubAdapter.js";

describe("MockGithubAdapter", () => {
  it("returns realistic Stellar/Soroban mock data", async () => {
    const adapter = new MockGithubAdapter();
    const issues = await adapter.getIssues();
    const repositories = await adapter.getRepositories();

    expect(repositories[0].owner).toBe("stellarops-labs");
    expect(issues.some((issue) => issue.title.includes("Soroban"))).toBe(true);
  });
});
