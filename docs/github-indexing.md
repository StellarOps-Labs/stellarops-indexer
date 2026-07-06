# GitHub Indexing

## Overview

StellarOps Indexer supports two indexing modes, selectable via a single
environment variable:

| Mode | Variable | Adapter used |
|------|----------|--------------|
| **Mock** (default) | `STELLAROPS_INDEXER_MOCK_MODE=true` | `MockGithubAdapter` |
| **Live** | `STELLAROPS_INDEXER_MOCK_MODE=false` | `RealGithubAdapter` |

---

## Mock Adapter

`MockGithubAdapter` returns deterministic Stellar/Soroban-themed repositories,
issues, pull requests, labels, and contributors. No GitHub token is required.
This is the default so that local development works out of the box.

---

## Real GitHub API Adapter

`RealGithubAdapter` implements the same `GithubAdapter` interface and fetches
live data from the [GitHub REST API](https://docs.github.com/en/rest).

### Prerequisites

1. Create a GitHub personal access token (classic) or a fine-grained token
   with **read-only** access to:
   - Repository metadata
   - Issues
   - Pull Requests
   - Labels
2. Copy `.env.example` to `.env` and fill in the required fields:

```env
STELLAROPS_INDEXER_MOCK_MODE=false
GITHUB_TOKEN=ghp_your_token_here
GITHUB_OWNER=your-org-or-username
GITHUB_REPOSITORY=your-repository-name
```

3. Start the server normally (`npm run dev`). The adapter is selected
   automatically at startup — no route code changes are required.

### Token safety

- Never hard-code tokens in source files.
- Keep `.env` out of version control (it is already listed in `.gitignore`).
- The adapter reads credentials exclusively from environment variables.
- If `GITHUB_TOKEN` is empty when `STELLAROPS_INDEXER_MOCK_MODE=false`, the
  server throws a descriptive error at startup rather than returning 401s
  during indexing.

---

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/index` | Run a full index using the configured adapter |
| `POST` | `/index/mock` | Stable alias for `/index` (backward compatible) |

Both routes return an `IndexSummary` and the current `mockMode` flag:

```json
{
  "summary": {
    "repositories": 1,
    "issues": 12,
    "pullRequests": 4,
    "labels": 8,
    "contributors": 6,
    "indexedAt": "2026-07-06T16:00:00.000Z"
  },
  "mockMode": false
}
```

---

## Data Mapping

### Labels

The adapter infers a label `category` from the label name prefix using the
project's naming convention (`area:`, `difficulty:`, `status:`, `ecosystem:`).
Labels without a recognised prefix are assigned the category `"type"`.

### Issues

- GitHub's issues endpoint returns both issues and pull requests. The adapter
  filters out any entry that has a `pull_request` key.
- `difficulty` is inferred from label names (`beginner`, `intermediate`,
  `advanced`). Defaults to `beginner`.
- `status` is inferred from the GitHub issue state and assignee presence.
- `readinessScore` defaults to `0` at index time and is computed by the
  readiness mapper when consumed by the API layer.

### Pull Requests

- `status` maps GitHub `state`/`merged_at`/`draft` fields to
  `open | merged | closed | draft`.
- `linkedIssueNumber` is extracted from the PR body using closing keywords
  (`closes #N`, `fixes #N`, `resolves #N`).
- `reviewStatus` is set to `review-required` when `requested_reviewers` is
  non-empty, and `pending` otherwise.
- `ciStatus` defaults to `not-configured` (the GitHub PR list endpoint does
  not include check-suite status; a future enhancement can query
  `/repos/{owner}/{repo}/commits/{sha}/check-runs`).

### Contributors

The GitHub contributor-stats endpoint tracks commits only. The adapter instead
derives contributor activity by aggregating the fetched issues and pull
requests:

- `assignedIssues` — open issues with this contributor as assignee.
- `completedIssues` — closed issues with this contributor as assignee.
- `openPullRequests` — PRs in `open` or `draft` state authored by this contributor.
- `mergedPullRequests` — PRs in `merged` state authored by this contributor.

---

## Rate Limit Handling

The adapter reads GitHub rate-limit response headers after every API call and
stores them internally. Call `adapter.getRateLimitInfo()` to inspect them:

```ts
const info = adapter.getRateLimitInfo();
// { limit: 5000, remaining: 4990, reset: 1700000000, used: 10 }
```

When the server returns a `403` or `429` response, the adapter surfaces the
error with the full GitHub error body so you can diagnose exhaustion quickly.

> **TODO**: Automatic back-off and retry when `x-ratelimit-remaining` reaches
> zero is planned as a follow-up enhancement.

---

## Pagination

The adapter currently fetches up to 100 items per resource per call
(`per_page=100`). For repositories with more than 100 issues, pull requests,
labels, or contributors, results will be truncated.

> **TODO**: Full cursor-based pagination (iterating the `Link: <…>; rel="next"`
> header) is planned as a follow-up enhancement.
