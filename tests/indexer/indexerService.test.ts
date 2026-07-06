import { beforeEach, describe, expect, it, vi } from "vitest";
import { IndexerService } from "../../src/indexer/indexerService.js";
import type { GithubAdapter } from "../../src/indexer/githubAdapter.js";
import type { Store } from "../../src/storage/store.js";
import type { Contributor } from "../../src/types/contributor.js";
import type { Issue } from "../../src/types/issue.js";
import type { Label } from "../../src/types/label.js";
import type { PullRequest } from "../../src/types/pullRequest.js";
import type { Repository } from "../../src/types/repository.js";

// ---------------------------------------------------------------------------
// Minimal stub fixtures
// ---------------------------------------------------------------------------

const REPO: Repository = {
  id: "repo-1",
  name: "stellarops-kit",
  owner: "stellarops-labs",
  url: "https://github.com/stellarops-labs/stellarops-kit",
  description: "A toolkit",
  primaryTopic: "soroban",
  issueCount: 1,
  pullRequestCount: 1,
  readinessScore: 80,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-07-01T00:00:00Z"
};

const LABEL: Label = {
  id: "label-1",
  name: "area:wallet",
  color: "0E8A16",
  description: "Wallet work",
  category: "area"
};

const ISSUE: Issue = {
  id: "issue-1",
  number: 1,
  title: "Fix wallet error",
  body: "## Problem\nNeeds a fix.",
  repository: "stellarops-kit",
  labels: [LABEL],
  difficulty: "beginner",
  status: "open",
  readinessScore: 90,
  assignee: null,
  createdAt: "2026-06-01T00:00:00Z",
  updatedAt: "2026-06-02T00:00:00Z"
};

const PR: PullRequest = {
  id: "pr-1",
  number: 10,
  title: "Fix wallet tests",
  repository: "stellarops-kit",
  author: "dev-soroban",
  status: "open",
  linkedIssueNumber: 1,
  reviewStatus: "review-required",
  ciStatus: "passing",
  createdAt: "2026-06-10T00:00:00Z",
  updatedAt: "2026-06-11T00:00:00Z"
};

const CONTRIBUTOR: Contributor = {
  id: "contributor-1",
  username: "dev-soroban",
  profileUrl: "https://github.com/dev-soroban",
  assignedIssues: 0,
  openPullRequests: 1,
  mergedPullRequests: 2,
  completedIssues: 0
};

// ---------------------------------------------------------------------------
// Stub adapter and store
// ---------------------------------------------------------------------------

function makeStubAdapter(): GithubAdapter {
  return {
    getRepositories: vi.fn().mockResolvedValue([REPO]),
    getIssues: vi.fn().mockResolvedValue([ISSUE]),
    getPullRequests: vi.fn().mockResolvedValue([PR]),
    getLabels: vi.fn().mockResolvedValue([LABEL]),
    getContributors: vi.fn().mockResolvedValue([CONTRIBUTOR])
  };
}

function makeStubStore(): Store {
  return {
    setRepositories: vi.fn(),
    getRepositories: vi.fn().mockReturnValue([]),
    upsertRepository: vi.fn(),
    setIssues: vi.fn(),
    getIssues: vi.fn().mockReturnValue([]),
    getIssueById: vi.fn().mockReturnValue(undefined),
    setPullRequests: vi.fn(),
    getPullRequests: vi.fn().mockReturnValue([]),
    setLabels: vi.fn(),
    getLabels: vi.fn().mockReturnValue([]),
    setContributors: vi.fn(),
    getContributors: vi.fn().mockReturnValue([]),
    clear: vi.fn()
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("IndexerService", () => {
  let adapter: GithubAdapter;
  let store: Store;
  let service: IndexerService;

  beforeEach(() => {
    adapter = makeStubAdapter();
    store = makeStubStore();
    service = new IndexerService(adapter, store);
  });

  describe("indexData()", () => {
    it("calls all five adapter methods", async () => {
      await service.indexData();
      expect(adapter.getRepositories).toHaveBeenCalledOnce();
      expect(adapter.getIssues).toHaveBeenCalledOnce();
      expect(adapter.getPullRequests).toHaveBeenCalledOnce();
      expect(adapter.getLabels).toHaveBeenCalledOnce();
      expect(adapter.getContributors).toHaveBeenCalledOnce();
    });

    it("writes fetched data into the store", async () => {
      await service.indexData();
      expect(store.setRepositories).toHaveBeenCalledWith([REPO]);
      expect(store.setIssues).toHaveBeenCalledWith([ISSUE]);
      expect(store.setPullRequests).toHaveBeenCalledWith([PR]);
      expect(store.setLabels).toHaveBeenCalledWith([LABEL]);
      expect(store.setContributors).toHaveBeenCalledWith([CONTRIBUTOR]);
    });

    it("returns a correct IndexSummary with counts and an ISO timestamp", async () => {
      const summary = await service.indexData();
      expect(summary.repositories).toBe(1);
      expect(summary.issues).toBe(1);
      expect(summary.pullRequests).toBe(1);
      expect(summary.labels).toBe(1);
      expect(summary.contributors).toBe(1);
      expect(new Date(summary.indexedAt).toISOString()).toBe(summary.indexedAt);
    });
  });

  describe("indexMockData() — backward-compat alias", () => {
    it("delegates to indexData() and returns the same summary shape", async () => {
      const summary = await service.indexMockData();
      expect(summary.repositories).toBe(1);
      expect(summary.issues).toBe(1);
      // Adapter should still have been called once
      expect(adapter.getRepositories).toHaveBeenCalledOnce();
    });
  });
});
