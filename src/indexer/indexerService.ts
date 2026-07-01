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

  async indexMockData(): Promise<IndexSummary> {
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
}
