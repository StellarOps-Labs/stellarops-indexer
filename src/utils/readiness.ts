export type ReadinessLevel = "needs-work" | "mostly-ready" | "ready";

export interface ReadinessResult {
  score: number;
  level: ReadinessLevel;
  missingFields: string[];
  suggestions: string[];
}

export interface ReadinessInput {
  body: string;
  labels: string[];
  difficulty?: string | null;
}

const checks = [
  { key: "problem statement", pattern: /problem|why|context/i, points: 15 },
  { key: "expected behavior", pattern: /expected behavior|expected outcome|should/i, points: 15 },
  { key: "files to update", pattern: /files? to update|affected files?|paths?/i, points: 15 },
  { key: "acceptance criteria", pattern: /acceptance criteria|done when|definition of done/i, points: 20 },
  { key: "Stellar/Soroban relevance", pattern: /stellar|soroban|rpc|wallet|contract|transaction/i, points: 15 }
];

export const calculateReadiness = (input: ReadinessInput): ReadinessResult => {
  const missingFields: string[] = [];
  const suggestions: string[] = [];
  let score = 0;

  for (const check of checks) {
    if (check.pattern.test(input.body)) {
      score += check.points;
    } else {
      missingFields.push(check.key);
      suggestions.push(`Add a clear ${check.key} section.`);
    }
  }

  if (input.labels.length > 0) {
    score += 10;
  } else {
    missingFields.push("labels");
    suggestions.push("Add labels that describe area, type, and readiness.");
  }

  if (input.difficulty) {
    score += 10;
  } else {
    missingFields.push("difficulty");
    suggestions.push("Set an explicit difficulty level.");
  }

  const boundedScore = Math.max(0, Math.min(100, score));
  const level: ReadinessLevel =
    boundedScore >= 80 ? "ready" : boundedScore >= 55 ? "mostly-ready" : "needs-work";

  return { score: boundedScore, level, missingFields, suggestions };
};
