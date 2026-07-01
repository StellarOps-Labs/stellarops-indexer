import type { GithubAdapter } from "./githubAdapter.js";
import type { Contributor } from "../types/contributor.js";
import type { Issue } from "../types/issue.js";
import type { Label } from "../types/label.js";
import type { PullRequest } from "../types/pullRequest.js";
import type { Repository } from "../types/repository.js";

const timestamp = "2026-07-01T12:00:00.000Z";

const labels: Label[] = [
  { id: "label-1", name: "area:wallet", color: "0E8A16", description: "Wallet connection work", category: "area" },
  { id: "label-2", name: "area:docs", color: "1D76DB", description: "Documentation improvements", category: "area" },
  { id: "label-3", name: "difficulty:beginner", color: "7057FF", description: "Good first contribution", category: "difficulty" },
  { id: "label-4", name: "status:ready", color: "2EA44F", description: "Ready for contributors", category: "status" },
  { id: "label-5", name: "ecosystem:soroban", color: "5319E7", description: "Soroban-specific task", category: "ecosystem" }
];

const fullIssueBody = `
## Problem
Maintainers need a clear task that improves Stellar/Soroban contributor workflows.

## Expected behavior
The implementation should be documented, tested, and easy to review.

## Files to update
src/components, docs, and tests.

## Stellar/Soroban relevance
This helps teams building wallet, RPC, contract, or transaction tooling.

## Acceptance criteria
- Implementation is covered by tests
- Documentation is updated
- Existing behavior remains stable
`;

export class MockGithubAdapter implements GithubAdapter {
  async getRepositories(): Promise<Repository[]> {
    return [
      {
        id: "repo-1",
        name: "stellarops-kit",
        owner: "stellarops-labs",
        url: "https://github.com/stellarops-labs/stellarops-kit",
        description: "Maintainer toolkit for creating high-quality Stellar and Soroban contributor issues.",
        primaryTopic: "soroban",
        issueCount: 5,
        pullRequestCount: 3,
        readinessScore: 86,
        createdAt: timestamp,
        updatedAt: timestamp
      },
      {
        id: "repo-2",
        name: "stellarops-board",
        owner: "stellarops-labs",
        url: "https://github.com/stellarops-labs/stellarops-board",
        description: "Dashboard for reviewing issue readiness, labels, and repository health.",
        primaryTopic: "maintainer-tools",
        issueCount: 8,
        pullRequestCount: 4,
        readinessScore: 78,
        createdAt: timestamp,
        updatedAt: timestamp
      }
    ];
  }

  async getIssues(): Promise<Issue[]> {
    const issueLabels = [labels[0], labels[2], labels[3], labels[4]];
    return [
      { id: "issue-1", number: 101, title: "Add wallet connection error state", body: fullIssueBody, repository: "stellarops-kit", labels: issueLabels, difficulty: "beginner", status: "open", readinessScore: 95, assignee: null, createdAt: timestamp, updatedAt: timestamp },
      { id: "issue-2", number: 102, title: "Add Soroban RPC configuration docs", body: fullIssueBody, repository: "stellarops-kit", labels: [labels[1], labels[2], labels[4]], difficulty: "beginner", status: "assigned", readinessScore: 88, assignee: "dev-soroban", createdAt: timestamp, updatedAt: timestamp },
      { id: "issue-3", number: 103, title: "Add transaction status component tests", body: fullIssueBody, repository: "stellarops-board", labels: [labels[2], labels[3]], difficulty: "intermediate", status: "in-progress", readinessScore: 82, assignee: "maintainer-maya", createdAt: timestamp, updatedAt: timestamp },
      { id: "issue-4", number: 104, title: "Add contract ID validation helper", body: fullIssueBody, repository: "stellarops-kit", labels: [labels[4], labels[3]], difficulty: "intermediate", status: "open", readinessScore: 84, assignee: null, createdAt: timestamp, updatedAt: timestamp },
      { id: "issue-5", number: 105, title: "Add network selector persistence", body: fullIssueBody, repository: "stellarops-board", labels: [labels[0], labels[3]], difficulty: "advanced", status: "open", readinessScore: 79, assignee: null, createdAt: timestamp, updatedAt: timestamp }
    ];
  }

  async getPullRequests(): Promise<PullRequest[]> {
    return [
      { id: "pr-1", number: 201, title: "Document Soroban RPC defaults", repository: "stellarops-kit", author: "dev-soroban", status: "open", linkedIssueNumber: 102, reviewStatus: "review-required", ciStatus: "passing", createdAt: timestamp, updatedAt: timestamp },
      { id: "pr-2", number: 202, title: "Add transaction status tests", repository: "stellarops-board", author: "maintainer-maya", status: "open", linkedIssueNumber: 103, reviewStatus: "pending", ciStatus: "passing", createdAt: timestamp, updatedAt: timestamp },
      { id: "pr-3", number: 203, title: "Improve issue readiness copy", repository: "stellarops-board", author: "orbit-builder", status: "merged", linkedIssueNumber: null, reviewStatus: "approved", ciStatus: "passing", createdAt: timestamp, updatedAt: timestamp }
    ];
  }

  async getLabels(): Promise<Label[]> {
    return labels;
  }

  async getContributors(): Promise<Contributor[]> {
    return [
      { id: "contributor-1", username: "dev-soroban", profileUrl: "https://github.com/dev-soroban", assignedIssues: 1, openPullRequests: 1, mergedPullRequests: 2, completedIssues: 3 },
      { id: "contributor-2", username: "maintainer-maya", profileUrl: "https://github.com/maintainer-maya", assignedIssues: 1, openPullRequests: 1, mergedPullRequests: 1, completedIssues: 2 },
      { id: "contributor-3", username: "orbit-builder", profileUrl: "https://github.com/orbit-builder", assignedIssues: 0, openPullRequests: 0, mergedPullRequests: 1, completedIssues: 1 }
    ];
  }
}
