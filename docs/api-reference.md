# API Reference

All endpoints return JSON. Mock mode is enabled by default.

## GET /health

```json
{
  "status": "ok",
  "service": "StellarOps Indexer",
  "uptime": 12.4,
  "timestamp": "2026-07-01T12:00:00.000Z",
  "mockMode": true,
  "version": "1.0.0"
}
```

## GET /repositories

Returns all repositories currently held in the in-memory store.

```json
{
  "repositories": [{ "id": "repo-1", "name": "stellarops-kit", "owner": "stellarops-labs" }],
  "count": 1,
  "mockMode": true
}
```

## POST /repositories/import

Imports a single repository into the store by `owner` and `name`. Existing
store data (other repositories, issues, labels, etc.) is preserved.

In mock mode the adapter returns its fixed dataset. When the requested
`owner/name` does not exactly match a mock entry, the first mock repository
is returned with the requested identifiers overlaid — so callers always
receive a well-formed response without needing GitHub credentials.

**Request body**

```json
{
  "owner": "stellar",
  "name": "stellar-core"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `owner` | string | ✅ | Non-empty; only `[a-zA-Z0-9_.-]` |
| `name` | string | ✅ | Non-empty; only `[a-zA-Z0-9_.-]` |

**201 Success**

```json
{
  "repository": {
    "id": "stellar-stellar-core",
    "name": "stellar-core",
    "owner": "stellar",
    "url": "https://github.com/stellar/stellar-core",
    "description": "Stellar core implementation",
    "primaryTopic": "soroban",
    "issueCount": 5,
    "pullRequestCount": 3,
    "readinessScore": 86,
    "createdAt": "2026-07-01T12:00:00.000Z",
    "updatedAt": "2026-07-01T12:00:00.000Z"
  },
  "imported": true,
  "mockMode": true,
  "importedAt": "2026-07-06T17:00:00.000Z"
}
```

**400 Validation error**

```json
{ "error": "Missing required field: owner must be a non-empty string." }
```

## GET /issues

Returns indexed issues. Supports `page` and `limit` query parameters for pagination.
`page` defaults to `1`, `limit` defaults to `25`, and `limit` must be no greater than `100`.

```json
{
  "issues": [{ "id": "issue-1", "number": 101, "title": "Add wallet connection error state" }],
  "count": 1,
  "pagination": {
    "page": 1,
    "limit": 25,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  },
  "mockMode": true
}
```

## GET /issues/:id

Returns one issue or a 404 response.

```json
{
  "issue": { "id": "issue-1", "number": 101, "title": "Add wallet connection error state" },
  "mockMode": true
}
```

## GET /pull-requests

```json
{
  "pullRequests": [{ "id": "pr-1", "number": 201, "reviewStatus": "review-required" }],
  "count": 1,
  "mockMode": true
}
```

## GET /labels

```json
{
  "labels": [{ "id": "label-1", "name": "area:wallet", "category": "area" }],
  "count": 1,
  "mockMode": true
}
```

## GET /contributors

```json
{
  "contributors": [{ "id": "contributor-1", "username": "dev-soroban" }],
  "count": 1,
  "mockMode": true
}
```
## GET /contributors/summary

Returns contributor activity summaries with derived fields for dashboard views.

```json
{
  "summaries": [
    {
      "id": "contributor-1",
      "username": "dev-soroban",
      "profileUrl": "https://github.com/dev-soroban",
      "assignedIssues": 2,
      "openPullRequests": 1,
      "mergedPullRequests": 4,
      "completedIssues": 3,
      "totalActivity": 10,
      "completionRate": 0.3,
      "reviewWorkload": 3
    }
  ],
  "count": 1,
  "mockMode": true
}
```

## POST /index

Triggers a full index run using the configured adapter (mock or live). All
five resource types are fetched and written into the in-memory store.

```json
{
  "summary": {
    "repositories": 2,
    "issues": 5,
    "pullRequests": 3,
    "labels": 5,
    "contributors": 3,
    "indexedAt": "2026-07-01T12:00:00.000Z"
  },
  "mockMode": true
}
```

## POST /index/mock

Stable alias for `POST /index`. Kept for backward compatibility.

```json
{
  "summary": {
    "repositories": 2,
    "issues": 5,
    "pullRequests": 3,
    "labels": 5,
    "contributors": 3,
    "indexedAt": "2026-07-01T12:00:00.000Z"
  },
  "mockMode": true
}
```
