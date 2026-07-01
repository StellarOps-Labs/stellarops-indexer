import { describe, expect, it } from "vitest";
import { mapIssueReadiness } from "../../src/indexer/readinessMapper.js";
import type { Issue } from "../../src/types/issue.js";

const issue: Issue = {
  id: "issue-test",
  number: 1,
  title: "Test readiness",
  body: "Problem: RPC setup is unclear. Expected behavior: documented setup. Files to update: docs. Stellar/Soroban relevance: Soroban RPC. Acceptance criteria: tests pass.",
  repository: "stellarops-kit",
  labels: [{ id: "1", name: "ecosystem:soroban", color: "fff", description: "Soroban", category: "ecosystem" }],
  difficulty: "beginner",
  status: "open",
  readinessScore: 0,
  assignee: null,
  createdAt: "2026-07-01T00:00:00.000Z",
  updatedAt: "2026-07-01T00:00:00.000Z"
};

describe("mapIssueReadiness", () => {
  it("calculates a ready score for complete issues", () => {
    const result = mapIssueReadiness(issue);

    expect(result.issueId).toBe("issue-test");
    expect(result.score).toBe(100);
    expect(result.level).toBe("ready");
  });
});
