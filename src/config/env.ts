import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mockMode: process.env.STELLAROPS_INDEXER_MOCK_MODE !== "false",
  githubOwner: process.env.GITHUB_OWNER ?? "stellarops-labs",
  githubRepository: process.env.GITHUB_REPOSITORY ?? "stellarops-kit",
  githubToken: process.env.GITHUB_TOKEN ?? ""
};
