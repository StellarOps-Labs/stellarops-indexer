import type { Issue } from "../types/issue.js";
import { calculateReadiness, type ReadinessResult } from "../utils/readiness.js";

export interface IssueReadiness extends ReadinessResult {
  issueId: string;
}

export const mapIssueReadiness = (issue: Issue): IssueReadiness => {
  const result = calculateReadiness({
    body: issue.body,
    labels: issue.labels.map((label) => label.name),
    difficulty: issue.difficulty
  });

  return {
    issueId: issue.id,
    ...result
  };
};
