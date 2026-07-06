import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RealGithubAdapter } from "../../src/indexer/realGithubAdapter.js";

// ---------------------------------------------------------------------------
// Minimal GitHub REST API fixture data
// ---------------------------------------------------------------------------

const GH_REPO = {
  id: 1,
  name: "stellarops-kit",
  owner: { login: "stellarops-labs" },
  html_url: "https://github.com/stellarops-labs/stellarops-kit",
  description: "Maintainer toolkit for Stellar/Soroban contributor issues.",
  topics: ["soroban", "stellar"],
  open_issues_count: 3,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2026-07-01T00:00:00Z"
};

const GH_LABELS = [
  { id: 10, name: "area:wallet", color: "0E8A16", description: "Wallet work" },
  { id: 11, name: "difficulty:beginner", color: "7057FF", description: "Good first contribution" },
  { id: 12, name: "status:ready", color: "2EA44F", description: "Ready" },
  { id: 13, name: "custom-label", color: "aabbcc", description: null }
];

const GH_ISSUES = [
  {
    id: 101,
    number: 1,
    title: "Add wallet error state",
    body: "## Problem\nNeeds a fix.",
    state: "open",
    labels: [GH_LABELS[0], GH_LABELS[1]],
    assignee: null,
    created_at: "2026-06-01T00:00:00Z",
    updated_at: "2026-06-02T00:00:00Z"
  },
  {
    id: 102,
    number: 2,
    title: "Fix something",
    body: "Fixes something",
    state: "closed",
    labels: [GH_LABELS[2]],
    assignee: { login: "dev-soroban" },
    created_at: "2026-05-01T00:00:00Z",
    updated_at: "2026-05-15T00:00:00Z"
  },
  // This entry has `pull_request` key — should be filtered out
  {
    id: 200,
    number: 10,
    title: "PR surfaced in issues list",
    body: "",
    state: "open",
    labels: [],
    assignee: null,
    pull_request: { url: "https://api.github.com/repos/o/r/pulls/10" },
    created_at: "2026-06-10T00:00:00Z",
    updated_at: "2026-06-11T00:00:00Z"
  }
];

const GH_PRS = [
  {
    id: 201,
    number: 10,
    title: "Add wallet tests",
    state: "open",
    draft: false,
    user: { login: "dev-soroban" },
    body: "Closes #1",
    merged_at: null,
    requested_reviewers: [{ login: "maintainer-maya" }],
    labels: [],
    created_at: "2026-06-10T00:00:00Z",
    updated_at: "2026-06-11T00:00:00Z"
  },
  {
    id: 202,
    number: 11,
    title: "Draft refactor",
    state: "open",
    draft: true,
    user: { login: "orbit-builder" },
    body: "",
    merged_at: null,
    requested_reviewers: [],
    labels: [],
    created_at: "2026-06-12T00:00:00Z",
    updated_at: "2026-06-13T00:00:00Z"
  },
  {
    id: 203,
    number: 12,
    title: "Merge docs fix",
    state: "closed",
    draft: false,
    user: { login: "dev-soroban" },
    body: "Fixes #2",
    merged_at: "2026-06-14T00:00:00Z",
    requested_reviewers: [],
    labels: [],
    created_at: "2026-06-13T00:00:00Z",
    updated_at: "2026-06-14T00:00:00Z"
  }
];

const GH_CONTRIBUTORS = [
  { id: 1, login: "dev-soroban", html_url: "https://github.com/dev-soroban", contributions: 10 },
  { id: 2, login: "orbit-builder", html_url: "https://github.com/orbit-builder", contributions: 3 }
];

// ---------------------------------------------------------------------------
// Fetch mock helpers
// ---------------------------------------------------------------------------

/** Build a mock Response with rate-limit headers and a JSON body. */
function mockResponse(body: unknown, status = 200) {
  const headers = new Headers({
    "x-ratelimit-limit": "5000",
    "x-ratelimit-remaining": "4990",
    "x-ratelimit-reset": "1700000000",
    "x-ratelimit-used": "10"
  });
  return {
    ok: status >= 200 && status < 300,
    status,
    headers,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body))
  } as unknown as Response;
}

/**
 * Maps URL path suffixes to fixture responses. The adapter calls several
 * endpoints; we route by matching URL substrings.
 */
function buildFetchMock() {
  return vi.fn((url: string) => {
    const u = url as string;
    if (u.endsWith(`/repos/stellarops-labs/stellarops-kit`)) {
      return Promise.resolve(mockResponse(GH_REPO));
    }
    if (u.includes("/issues")) {
      return Promise.resolve(mockResponse(GH_ISSUES));
    }
    if (u.includes("/pulls")) {
      return Promise.resolve(mockResponse(GH_PRS));
    }
    if (u.includes("/labels")) {
      return Promise.resolve(mockResponse(GH_LABELS));
    }
    if (u.includes("/contributors")) {
      return Promise.resolve(mockResponse(GH_CONTRIBUTORS));
    }
    return Promise.resolve(mockResponse({ error: "not found" }, 404));
  });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("RealGithubAdapter", () => {
  let fetchMock: ReturnType<typeof buildFetchMock>;

  beforeEach(() => {
    fetchMock = buildFetchMock();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // -------------------------------------------------------------------------
  // Constructor guard
  // -------------------------------------------------------------------------

  it("throws when constructed with an empty token", () => {
    expect(() => new RealGithubAdapter("owner", "repo", "")).toThrow(
      "RealGithubAdapter requires a non-empty GitHub token"
    );
  });

  it("constructs successfully with a valid token", () => {
    expect(() => new RealGithubAdapter("owner", "repo", "ghp_token")).not.toThrow();
  });

  // -------------------------------------------------------------------------
  // getRepositories
  // -------------------------------------------------------------------------

  describe("getRepositories()", () => {
    it("returns a single-item array mapped from the GitHub repo shape", async () => {
      const adapter = new RealGithubAdapter(
        "stellarops-labs",
        "stellarops-kit",
        "ghp_token",
        "https://api.github.com"
      );
      const repos = await adapter.getRepositories();

      expect(repos).toHaveLength(1);
      expect(repos[0].id).toBe("1");
      expect(repos[0].name).toBe("stellarops-kit");
      expect(repos[0].owner).toBe("stellarops-labs");
      expect(repos[0].primaryTopic).toBe("soroban");
      expect(repos[0].url).toBe("https://github.com/stellarops-labs/stellarops-kit");
    });
  });

  // -------------------------------------------------------------------------
  // getLabels
  // -------------------------------------------------------------------------

  describe("getLabels()", () => {
    it("infers category from label name prefix", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const labels = await adapter.getLabels();

      const area = labels.find((l) => l.name === "area:wallet");
      const difficulty = labels.find((l) => l.name === "difficulty:beginner");
      const custom = labels.find((l) => l.name === "custom-label");

      expect(area?.category).toBe("area");
      expect(difficulty?.category).toBe("difficulty");
      expect(custom?.category).toBe("type"); // unknown prefix → "type"
    });

    it("returns an empty string for null descriptions", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const labels = await adapter.getLabels();
      const custom = labels.find((l) => l.name === "custom-label");
      expect(custom?.description).toBe("");
    });
  });

  // -------------------------------------------------------------------------
  // getIssues
  // -------------------------------------------------------------------------

  describe("getIssues()", () => {
    it("filters out pull requests surfaced in the issues list", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const issues = await adapter.getIssues();

      // GH_ISSUES has 3 entries; one has `pull_request` key → should be excluded
      expect(issues).toHaveLength(2);
      expect(issues.every((i) => i.title !== "PR surfaced in issues list")).toBe(true);
    });

    it("maps state=open + no assignee → status open", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const issues = await adapter.getIssues();
      const open = issues.find((i) => i.number === 1);
      expect(open?.status).toBe("open");
      expect(open?.assignee).toBeNull();
    });

    it("maps state=closed → status closed", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const issues = await adapter.getIssues();
      const closed = issues.find((i) => i.number === 2);
      expect(closed?.status).toBe("closed");
    });

    it("infers difficulty from label names", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const issues = await adapter.getIssues();
      const beginnerIssue = issues.find((i) => i.number === 1);
      expect(beginnerIssue?.difficulty).toBe("beginner");
    });
  });

  // -------------------------------------------------------------------------
  // getPullRequests
  // -------------------------------------------------------------------------

  describe("getPullRequests()", () => {
    it("maps draft PR → status draft", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const prs = await adapter.getPullRequests();
      const draft = prs.find((p) => p.number === 11);
      expect(draft?.status).toBe("draft");
    });

    it("maps merged PR → status merged", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const prs = await adapter.getPullRequests();
      const merged = prs.find((p) => p.number === 12);
      expect(merged?.status).toBe("merged");
    });

    it("extracts linked issue number from PR body", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const prs = await adapter.getPullRequests();
      const pr = prs.find((p) => p.number === 10);
      expect(pr?.linkedIssueNumber).toBe(1);
    });

    it("sets review-required when requested_reviewers is non-empty", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const prs = await adapter.getPullRequests();
      const reviewed = prs.find((p) => p.number === 10);
      expect(reviewed?.reviewStatus).toBe("review-required");
    });
  });

  // -------------------------------------------------------------------------
  // getContributors
  // -------------------------------------------------------------------------

  describe("getContributors()", () => {
    it("derives open PR count and merged PR count from fetched data", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const contributors = await adapter.getContributors();

      const devSoroban = contributors.find((c) => c.username === "dev-soroban");
      // dev-soroban: PR #10 is open, PR #12 is merged
      expect(devSoroban?.openPullRequests).toBe(1);
      expect(devSoroban?.mergedPullRequests).toBe(1);
    });

    it("derives completed issues count for assignees with closed issues", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      const contributors = await adapter.getContributors();

      const devSoroban = contributors.find((c) => c.username === "dev-soroban");
      // Issue #2 is closed and assigned to dev-soroban
      expect(devSoroban?.completedIssues).toBe(1);
      expect(devSoroban?.assignedIssues).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  // Rate-limit info
  // -------------------------------------------------------------------------

  describe("getRateLimitInfo()", () => {
    it("returns null before any call is made", () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      expect(adapter.getRateLimitInfo()).toBeNull();
    });

    it("returns parsed rate-limit headers after a fetch", async () => {
      const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
      await adapter.getRepositories();
      const info = adapter.getRateLimitInfo();
      expect(info?.limit).toBe(5000);
      expect(info?.remaining).toBe(4990);
      expect(info?.used).toBe(10);
    });
  });

  // -------------------------------------------------------------------------
  // Error handling
  // -------------------------------------------------------------------------

  it("throws a descriptive error on non-2xx GitHub API response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(mockResponse({ message: "Bad credentials" }, 401)))
    );
    const adapter = new RealGithubAdapter("stellarops-labs", "stellarops-kit", "ghp_token");
    await expect(adapter.getRepositories()).rejects.toThrow("GitHub API error 401");
  });
});
