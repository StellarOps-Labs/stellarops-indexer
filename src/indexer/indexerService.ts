import type { Store } from "../storage/store.js";
import type { GithubAdapter } from "./githubAdapter.js";

export interface IndexSummary {
  repositories: number;
  issues: number;
  pullRequests: number;
  labels: number;
  contributors: number;
  indexedAt: string;
}

export class IndexerService {
  constructor(
    private readonly adapter: GithubAdapter,
    private readonly store: Store
  ) {}

  /**
   * Fetch all data from the configured adapter (mock or live) and write it
   * into the in-memory store. Returns an {@link IndexSummary} describing
   * how many records were indexed.
   */
  async indexData(): Promise<IndexSummary> {
    const [repositories, issues, pullRequests, labels, contributors] = await Promise.all([
      this.adapter.getRepositories(),
      this.adapter.getIssues(),
      this.adapter.getPullRequests(),
      this.adapter.getLabels(),
      this.adapter.getContributors()
    ]);

    this.store.setRepositories(repositories);
    this.store.setIssues(issues);
    this.store.setPullRequests(pullRequests);
    this.store.setLabels(labels);
    this.store.setContributors(contributors);

    return {
      repositories: repositories.length,
      issues: issues.length,
      pullRequests: pullRequests.length,
      labels: labels.length,
      contributors: contributors.length,
      indexedAt: new Date().toISOString()
    };
  }

  /**
   * @deprecated Use {@link indexData} instead. Kept for backward compatibility
   * with callers that reference `indexMockData` directly.
   */
  async indexMockData(): Promise<IndexSummary> {
    return this.indexData();
  }
}
