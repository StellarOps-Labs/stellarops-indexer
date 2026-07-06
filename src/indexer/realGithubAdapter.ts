import type { GithubAdapter } from "./githubAdapter.js";
import type { Contributor } from "../types/contributor.js";
import type { Issue, IssueDifficulty, IssueStatus } from "../types/issue.js";
import type { Label } from "../types/label.js";
import type { PullRequest, CiStatus, ReviewStatus } from "../types/pullRequest.js";
import type { Repository } from "../types/repository.js";

// ---------------------------------------------------------------------------
// GitHub REST API response shapes (minimal — only fields we consume)
// ---------------------------------------------------------------------------

interface GhRepo {
  id: number;
  name: string;
  owner: { login: string };
  html_url: string;
  description: string | null;
  topics?: string[];
  open_issues_count: number;
  created_at: string;
  updated_at: string;
}

interface GhLabel {
  id: number;
  name: string;
  color: string;
  description: string | null;
}

interface GhIssue {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
  labels: GhLabel[];
  assignee: { login: string } | null;
  pull_request?: unknown; // present when the issue is actually a PR
  created_at: string;
  updated_at: string;
}

interface GhPullRequest {
  id: number;
  number: number;
  title: string;
  state: "open" | "closed";
  draft: boolean;
  user: { login: string };
  body: string | null;
  merged_at: string | null;
  requested_reviewers: { login: string }[];
  labels: GhLabel[];
  created_at: string;
  updated_at: string;
}

interface GhContributor {
  id: number;
  login: string;
  html_url: string;
  contributions: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Infer the label category from a structured name prefix (e.g. "area:wallet"
 * → "area", "difficulty:beginner" → "difficulty"). Falls back to "type".
 */
function inferLabelCategory(name: string): Label["category"] {
  const prefix = name.split(":")[0].toLowerCase();
  const knownCategories: Label["category"][] = ["area", "difficulty", "status", "ecosystem", "type"];
  return (knownCategories.includes(prefix as Label["category"]) ? prefix : "type") as Label["category"];
}

/** Map a GitHub issue state + assignee to an `IssueStatus`. */
function inferIssueStatus(state: GhIssue["state"], assignee: GhIssue["assignee"]): IssueStatus {
  if (state === "closed") return "closed";
  if (assignee) return "assigned";
  return "open";
}

/** Map a GitHub label name to an `IssueDifficulty` if possible. */
function inferDifficulty(labels: GhLabel[]): IssueDifficulty {
  for (const label of labels) {
    const lower = label.name.toLowerCase();
    if (lower.includes("beginner") || lower.includes("good first")) return "beginner";
    if (lower.includes("intermediate")) return "intermediate";
    if (lower.includes("advanced") || lower.includes("expert")) return "advanced";
  }
  return "beginner"; // safe default
}

/** Map GitHub PR state/merge fields to our `PullRequestStatus`. */
function inferPrStatus(pr: GhPullRequest): PullRequest["status"] {
  if (pr.draft) return "draft";
  if (pr.merged_at) return "merged";
  if (pr.state === "closed") return "closed";
  return "open";
}

/** Derive a coarse `ReviewStatus` from requested reviewers presence. */
function inferReviewStatus(pr: GhPullRequest): ReviewStatus {
  if (pr.requested_reviewers.length > 0) return "review-required";
  return "pending";
}

/** Parse GitHub rate-limit headers from a fetch `Response`. */
function parseRateLimit(response: Response): RateLimitInfo {
  return {
    limit: Number(response.headers.get("x-ratelimit-limit") ?? 0),
    remaining: Number(response.headers.get("x-ratelimit-remaining") ?? 0),
    reset: Number(response.headers.get("x-ratelimit-reset") ?? 0),
    used: Number(response.headers.get("x-ratelimit-used") ?? 0)
  };
}

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface RateLimitInfo {
  /** Maximum requests per hour for this token. */
  limit: number;
  /** Remaining requests in the current window. */
  remaining: number;
  /** Unix timestamp (seconds) when the window resets. */
  reset: number;
  /** Requests used so far in the current window. */
  used: number;
}

// ---------------------------------------------------------------------------
// RealGithubAdapter
// ---------------------------------------------------------------------------

/**
 * Live GitHub API adapter that implements {@link GithubAdapter}.
 *
 * Reads from the GitHub REST API using a personal-access token (classic) or
 * a fine-grained token with **read-only** access to Issues, Pull Requests,
 * Repository metadata, and Labels.
 *
 * Credentials and target repository are resolved from environment variables
 * via {@link env} and should never be hard-coded. See `docs/github-indexing.md`
 * for setup instructions.
 *
 * @example
 * ```ts
 * const adapter = new RealGithubAdapter("stellar", "stellar-core", token);
 * const repos = await adapter.getRepositories();
 * ```
 *
 * @remarks
 * Pagination: the adapter fetches up to 100 items per resource per call
 * (`per_page=100`). Full cursor-based pagination is planned — see the
 * `TODO` in each fetch helper.
 */
export class RealGithubAdapter implements GithubAdapter {
  private readonly owner: string;
  private readonly repo: string;
  private readonly token: string;
  private readonly baseUrl: string;

  /** Rate-limit info from the most recent response; `null` until first call. */
  private lastRateLimit: RateLimitInfo | null = null;

  constructor(
    owner: string,
    repo: string,
    token: string,
    apiBaseUrl = "https://api.github.com"
  ) {
    if (!token) {
      throw new Error(
        "RealGithubAdapter requires a non-empty GitHub token. " +
          "Set GITHUB_TOKEN in your environment or use MockGithubAdapter for local development."
      );
    }
    this.owner = owner;
    this.repo = repo;
    this.token = token;
    this.baseUrl = apiBaseUrl.replace(/\/$/, "");
  }

  // -------------------------------------------------------------------------
  // GithubAdapter implementation
  // -------------------------------------------------------------------------

  async getRepositories(): Promise<Repository[]> {
    const ghRepo = await this.get<GhRepo>(`/repos/${this.owner}/${this.repo}`);

    const primaryTopic = ghRepo.topics?.[0] ?? "stellar";
    // open_issues_count includes PRs; we report it as-is for now
    return [
      {
        id: String(ghRepo.id),
        name: ghRepo.name,
        owner: ghRepo.owner.login,
        url: ghRepo.html_url,
        description: ghRepo.description ?? "",
        primaryTopic,
        issueCount: ghRepo.open_issues_count,
        pullRequestCount: 0, // derived separately; GitHub bundles PRs into issue count
        readinessScore: 0,   // computed by IndexerService / readinessMapper
        createdAt: ghRepo.created_at,
        updatedAt: ghRepo.updated_at
      }
    ];
  }

  async getIssues(): Promise<Issue[]> {
    // TODO: add full pagination support (iterate Link header until no "next")
    const ghIssues = await this.get<GhIssue[]>(
      `/repos/${this.owner}/${this.repo}/issues?state=all&per_page=100`
    );

    const labels = await this.getLabels();
    const labelMap = new Map(labels.map((l) => [l.name, l]));

    return ghIssues
      .filter((i) => !i.pull_request) // exclude PRs that GitHub surfaces in the issues list
      .map((i): Issue => {
        const mappedLabels = i.labels.map(
          (gl): Label =>
            labelMap.get(gl.name) ?? {
              id: String(gl.id),
              name: gl.name,
              color: gl.color,
              description: gl.description ?? "",
              category: inferLabelCategory(gl.name)
            }
        );

        return {
          id: String(i.id),
          number: i.number,
          title: i.title,
          body: i.body ?? "",
          repository: this.repo,
          labels: mappedLabels,
          difficulty: inferDifficulty(i.labels),
          status: inferIssueStatus(i.state, i.assignee),
          readinessScore: 0, // computed by readinessMapper
          assignee: i.assignee?.login ?? null,
          createdAt: i.created_at,
          updatedAt: i.updated_at
        };
      });
  }

  async getPullRequests(): Promise<PullRequest[]> {
    // TODO: add full pagination support
    const ghPrs = await this.get<GhPullRequest[]>(
      `/repos/${this.owner}/${this.repo}/pulls?state=all&per_page=100`
    );

    return ghPrs.map((pr): PullRequest => {
      // Attempt to extract a linked issue number from the PR body ("closes #123")
      const linkedIssueNumber = extractLinkedIssue(pr.body ?? "");

      // GitHub REST does not expose individual check-suite status on the PR list
      // endpoint; we default to "not-configured" and note it as a future enhancement.
      const ciStatus: CiStatus = "not-configured";

      return {
        id: String(pr.id),
        number: pr.number,
        title: pr.title,
        repository: this.repo,
        author: pr.user.login,
        status: inferPrStatus(pr),
        linkedIssueNumber,
        reviewStatus: inferReviewStatus(pr),
        ciStatus,
        createdAt: pr.created_at,
        updatedAt: pr.updated_at
      };
    });
  }

  async getLabels(): Promise<Label[]> {
    // TODO: add full pagination support
    const ghLabels = await this.get<GhLabel[]>(
      `/repos/${this.owner}/${this.repo}/labels?per_page=100`
    );

    return ghLabels.map((gl): Label => ({
      id: String(gl.id),
      name: gl.name,
      color: gl.color,
      description: gl.description ?? "",
      category: inferLabelCategory(gl.name)
    }));
  }

  /**
   * Derives contributor stats by aggregating the fetched issues and pull
   * requests. The GitHub contributor-stats endpoint (`/stats/contributors`)
   * only tracks commits, not issue/PR activity, so we build this ourselves.
   */
  async getContributors(): Promise<Contributor[]> {
    const [issues, prs, ghContributors] = await Promise.all([
      this.getIssues(),
      this.getPullRequests(),
      this.get<GhContributor[]>(`/repos/${this.owner}/${this.repo}/contributors?per_page=100`)
    ]);

    // Build activity maps
    const assignedIssueCount = new Map<string, number>();
    const completedIssueCount = new Map<string, number>();
    for (const issue of issues) {
      if (issue.assignee) {
        assignedIssueCount.set(
          issue.assignee,
          (assignedIssueCount.get(issue.assignee) ?? 0) + 1
        );
        if (issue.status === "closed") {
          completedIssueCount.set(
            issue.assignee,
            (completedIssueCount.get(issue.assignee) ?? 0) + 1
          );
        }
      }
    }

    const openPrCount = new Map<string, number>();
    const mergedPrCount = new Map<string, number>();
    for (const pr of prs) {
      if (pr.status === "open" || pr.status === "draft") {
        openPrCount.set(pr.author, (openPrCount.get(pr.author) ?? 0) + 1);
      }
      if (pr.status === "merged") {
        mergedPrCount.set(pr.author, (mergedPrCount.get(pr.author) ?? 0) + 1);
      }
    }

    return ghContributors.map((gc): Contributor => ({
      id: String(gc.id),
      username: gc.login,
      profileUrl: gc.html_url,
      assignedIssues: assignedIssueCount.get(gc.login) ?? 0,
      openPullRequests: openPrCount.get(gc.login) ?? 0,
      mergedPullRequests: mergedPrCount.get(gc.login) ?? 0,
      completedIssues: completedIssueCount.get(gc.login) ?? 0
    }));
  }

  // -------------------------------------------------------------------------
  // Monitoring helper (not part of GithubAdapter interface)
  // -------------------------------------------------------------------------

  /**
   * Returns the rate-limit information recorded from the most recent GitHub
   * API call, or `null` if no call has been made yet.
   */
  getRateLimitInfo(): RateLimitInfo | null {
    return this.lastRateLimit;
  }

  // -------------------------------------------------------------------------
  // Private fetch helper
  // -------------------------------------------------------------------------

  private async get<T>(path: string): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28"
      }
    });

    this.lastRateLimit = parseRateLimit(response);

    if (!response.ok) {
      throw new Error(
        `GitHub API error ${response.status} for ${url}: ${await response.text()}`
      );
    }

    return response.json() as Promise<T>;
  }
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

/**
 * Extract a linked issue number from a PR body using common closing keywords
 * (e.g. "closes #123", "fixes #42").
 */
function extractLinkedIssue(body: string): number | null {
  const match = body.match(/(?:closes?|fixes?|resolves?)\s+#(\d+)/i);
  return match ? Number(match[1]) : null;
}
