# Architecture

StellarOps Indexer is split into small backend layers so contributors can replace mock infrastructure with production adapters over time.

## API Layer

The API layer lives in `src/api`. Each route module receives the storage interface and returns JSON responses with counts and `mockMode` metadata. This keeps request handling separate from indexing concerns.

## Indexer Layer

The indexer layer lives in `src/indexer`. `IndexerService` pulls repositories, issues, pull requests, labels, and contributors from a GitHub adapter and writes them to storage. `POST /index/mock` calls this service.

## Adapter Layer

`GithubAdapter` defines the contract for source data. `MockGithubAdapter` implements it with realistic Stellar/Soroban workflow data. A future adapter can call the real GitHub REST or GraphQL API without changing API routes.

## Storage Layer

`Store` defines repository, issue, pull request, label, contributor, lookup, and clear methods. `MemoryStore` is the MVP implementation.

TODO: add PostgreSQL storage adapter.

## Readiness Mapper

The readiness mapper scores issue descriptions based on problem statement, expected behavior, files to update, acceptance criteria, labels, difficulty, and Stellar/Soroban relevance.

## Future GitHub API Integration

Real GitHub integration should add authenticated and unauthenticated modes, pagination, rate limit handling, repository import, and webhook updates. Secrets must come from environment variables only.
