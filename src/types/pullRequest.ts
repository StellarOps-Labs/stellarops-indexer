export type PullRequestStatus = "open" | "merged" | "closed" | "draft";
export type ReviewStatus = "pending" | "approved" | "changes-requested" | "review-required";
export type CiStatus = "pending" | "passing" | "failing" | "not-configured";

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  repository: string;
  author: string;
  status: PullRequestStatus;
  linkedIssueNumber: number | null;
  reviewStatus: ReviewStatus;
  ciStatus: CiStatus;
  createdAt: string;
  updatedAt: string;
}
