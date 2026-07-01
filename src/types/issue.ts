import type { Label } from "./label.js";

export type IssueDifficulty = "beginner" | "intermediate" | "advanced";
export type IssueStatus = "open" | "assigned" | "in-progress" | "closed";

export interface Issue {
  id: string;
  number: number;
  title: string;
  body: string;
  repository: string;
  labels: Label[];
  difficulty: IssueDifficulty;
  status: IssueStatus;
  readinessScore: number;
  assignee: string | null;
  createdAt: string;
  updatedAt: string;
}
