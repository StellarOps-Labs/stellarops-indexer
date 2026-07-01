import type { Contributor } from "../types/contributor.js";
import type { Issue } from "../types/issue.js";
import type { Label } from "../types/label.js";
import type { PullRequest } from "../types/pullRequest.js";
import type { Repository } from "../types/repository.js";

export interface GithubAdapter {
  getRepositories(): Promise<Repository[]>;
  getIssues(): Promise<Issue[]>;
  getPullRequests(): Promise<PullRequest[]>;
  getLabels(): Promise<Label[]>;
  getContributors(): Promise<Contributor[]>;
}

// TODO: add real GitHub API integration
// TODO: add rate limit handling
