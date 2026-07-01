# Contributing

Thanks for helping improve StellarOps Indexer.

## Local Setup

```bash
npm install
npm run dev
```

## Before Opening a Pull Request

Run:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Contributor Issues

Good issues should include a problem statement, expected behavior, files to update, Stellar/Soroban relevance, acceptance criteria, and difficulty.

## Scope

This MVP uses mock data by default. Real GitHub API support should be added through the adapter interface without hardcoding secrets or requiring tokens for local development.
