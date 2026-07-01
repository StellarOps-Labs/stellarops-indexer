# GitHub Indexing

## Mock Adapter

The MVP uses `MockGithubAdapter`, which returns deterministic Stellar/Soroban-themed repositories, issues, pull requests, labels, and contributors. This keeps local setup simple and avoids requiring a GitHub token.

## Future GitHub API Adapter

A production adapter should implement `GithubAdapter` and fetch data from GitHub REST or GraphQL APIs. It should support repository import, pagination, issue filtering, linked pull request detection, and reviewer status mapping.

TODO: add pagination.

## Rate Limit Considerations

The future adapter should inspect GitHub rate limit headers, back off when needed, and expose indexing summaries that make partial refreshes clear.

TODO: add rate limit handling.

## Token Safety

Never hardcode tokens. Read `GITHUB_TOKEN` from environment variables, keep `.env` out of git, and allow unauthenticated mock development.
