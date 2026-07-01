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
