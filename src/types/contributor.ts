export interface Contributor {
  id: string;
  username: string;
  profileUrl: string;
  assignedIssues: number;
  openPullRequests: number;
  mergedPullRequests: number;
  completedIssues: number;
}
export interface ContributorActivitySummary extends Contributor {
  totalActivity: number;
  completionRate: number;
  reviewWorkload: number;
}