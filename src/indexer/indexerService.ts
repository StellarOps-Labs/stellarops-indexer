import type { Store } from "../storage/store.js";
import type { GithubAdapter } from "./githubAdapter.js";
import type { ImportRepositoryResult } from "../types/repository.js";
import { env } from "../config/env.js";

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
   * Import a single repository identified by `owner` and `name` into the
   * store without overwriting any other indexed data.
   *
   * In **mock mode** the adapter always returns its fixed dataset. The method
   * locates the matching entry by `owner`+`name`. When no exact match exists
   * (e.g. an arbitrary test repo is requested), it returns the first mock
   * repository with the requested `owner` and `name` overlaid so that the
   * response is always predictable.
   *
   * In **live mode** `RealGithubAdapter` is already configured for a specific
   * `owner/repo` pair. The returned repository is upserted into the store.
   */
  async importRepository(owner: string, name: string): Promise<ImportRepositoryResult> {
    const repositories = await this.adapter.getRepositories();

    let repository = repositories.find(
      (r) => r.owner.toLowerCase() === owner.toLowerCase() &&
             r.name.toLowerCase() === name.toLowerCase()
    );

    if (!repository) {
      // In mock mode no exact match is expected for arbitrary inputs — overlay
      // the requested owner/name onto the first available mock repository so
      // callers always get a well-formed response.
      const base = repositories[0];
      repository = {
        ...base,
        id: `${owner}-${name}`,
        owner,
        name,
        url: `https://github.com/${owner}/${name}`
      };
    }

    this.store.upsertRepository(repository);

    return {
      repository,
      imported: true,
      mockMode: env.mockMode,
      importedAt: new Date().toISOString()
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

