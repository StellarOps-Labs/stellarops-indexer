import type { Contributor } from "../types/contributor.js";
import type { Issue } from "../types/issue.js";
import type { Label } from "../types/label.js";
import type { PullRequest } from "../types/pullRequest.js";
import type { Repository } from "../types/repository.js";

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Store {
  setRepositories(repositories: Repository[]): void;
  getRepositories(): Repository[];
  upsertRepository(repository: Repository): void;
  setIssues(issues: Issue[]): void;
  getIssues(): Issue[];
  getIssuesPage(options: PaginationOptions): PaginatedResult<Issue>;
  getIssueById(id: string): Issue | undefined;
  setPullRequests(pullRequests: PullRequest[]): void;
  getPullRequests(): PullRequest[];
  setLabels(labels: Label[]): void;
  getLabels(): Label[];
  setContributors(contributors: Contributor[]): void;
  getContributors(): Contributor[];
  clear(): void;
}
