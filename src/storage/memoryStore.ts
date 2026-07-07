import type { Contributor } from "../types/contributor.js";
import type { Issue } from "../types/issue.js";
import type { Label } from "../types/label.js";
import type { PullRequest } from "../types/pullRequest.js";
import type { Repository } from "../types/repository.js";
import type { PaginatedResult, PaginationOptions, Store } from "./store.js";

export class MemoryStore implements Store {
  private repositories: Repository[] = [];
  private issues: Issue[] = [];
  private pullRequests: PullRequest[] = [];
  private labels: Label[] = [];
  private contributors: Contributor[] = [];

  setRepositories(repositories: Repository[]): void {
    this.repositories = [...repositories];
  }

  getRepositories(): Repository[] {
    return [...this.repositories];
  }

  upsertRepository(repository: Repository): void {
    const index = this.repositories.findIndex((r) => r.id === repository.id);
    if (index !== -1) {
      this.repositories[index] = repository;
    } else {
      this.repositories.push(repository);
    }
  }

  setIssues(issues: Issue[]): void {
    this.issues = [...issues];
  }

  getIssues(): Issue[] {
    return [...this.issues];
  }

  getIssuesPage(options: PaginationOptions): PaginatedResult<Issue> {
    const total = this.issues.length;
    const startIndex = (options.page - 1) * options.limit;
    const totalPages = Math.ceil(total / options.limit);
    const items = this.issues.slice(startIndex, startIndex + options.limit);

    return {
      items,
      total,
      page: options.page,
      limit: options.limit,
      totalPages,
      hasNextPage: options.page < totalPages,
      hasPreviousPage: options.page > 1
    };
  }

  getIssueById(id: string): Issue | undefined {
    return this.issues.find((issue) => issue.id === id);
  }

  setPullRequests(pullRequests: PullRequest[]): void {
    this.pullRequests = [...pullRequests];
  }

  getPullRequests(): PullRequest[] {
    return [...this.pullRequests];
  }

  setLabels(labels: Label[]): void {
    this.labels = [...labels];
  }

  getLabels(): Label[] {
    return [...this.labels];
  }

  setContributors(contributors: Contributor[]): void {
    this.contributors = [...contributors];
  }

  getContributors(): Contributor[] {
    return [...this.contributors];
  }

  clear(): void {
    this.repositories = [];
    this.issues = [];
    this.pullRequests = [];
    this.labels = [];
    this.contributors = [];
  }
}
