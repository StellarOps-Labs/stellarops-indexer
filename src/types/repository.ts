export interface Repository {
  id: string;
  name: string;
  owner: string;
  url: string;
  description: string;
  primaryTopic: string;
  issueCount: number;
  pullRequestCount: number;
  readinessScore: number;
  createdAt: string;
  updatedAt: string;
}

/** Request body accepted by `POST /repositories/import`. */
export interface ImportRepositoryRequest {
  /** GitHub organisation or username that owns the repository. */
  owner: string;
  /** Repository name (without the owner prefix). */
  name: string;
}

/** Response returned by `POST /repositories/import` on success. */
export interface ImportRepositoryResult {
  /** The repository record that was imported into the store. */
  repository: Repository;
  /** Always `true` when the endpoint succeeds. */
  imported: boolean;
  /** Whether the server is running in mock mode. */
  mockMode: boolean;
  /** ISO 8601 timestamp of when the import completed. */
  importedAt: string;
}
