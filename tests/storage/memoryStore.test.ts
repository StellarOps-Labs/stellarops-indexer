import { describe, expect, it } from "vitest";
import { MemoryStore } from "../../src/storage/memoryStore.js";

describe("MemoryStore", () => {
  it("stores, retrieves, looks up, and clears data", () => {
    const store = new MemoryStore();
    store.setIssues([
      {
        id: "issue-1",
        number: 1,
        title: "Issue",
        body: "Body",
        repository: "repo",
        labels: [],
        difficulty: "beginner",
        status: "open",
        readinessScore: 10,
        assignee: null,
        createdAt: "2026-07-01T00:00:00.000Z",
        updatedAt: "2026-07-01T00:00:00.000Z"
      }
    ]);

    expect(store.getIssueById("issue-1")?.title).toBe("Issue");
    expect(store.getIssuesPage({ page: 1, limit: 1 })).toEqual({
      items: store.getIssues(),
      total: 1,
      page: 1,
      limit: 1,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false
    });

    store.clear();
    expect(store.getIssues()).toHaveLength(0);
  });
});
