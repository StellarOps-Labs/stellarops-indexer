export interface Contributor {
  id: string;
  username: string;
  profileUrl: string;
  assignedIssues: number;
  openPullRequests: number;
  mergedPullRequests: number;
  completedIssues: number;
}
