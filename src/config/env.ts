import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mockMode: process.env.STELLAROPS_INDEXER_MOCK_MODE !== "false",
  githubOwner: process.env.GITHUB_OWNER ?? "stellarops-labs",
  githubRepository: process.env.GITHUB_REPOSITORY ?? "stellarops-kit",
  githubToken: process.env.GITHUB_TOKEN ?? "",
  githubApiBaseUrl: process.env.GITHUB_API_BASE_URL ?? "https://api.github.com"
};

/**
 * Call this during server startup when live mode is enabled
 * (`STELLAROPS_INDEXER_MOCK_MODE=false`). Throws if required credentials
 * are missing so the process fails fast rather than returning 401s at
 * index time.
 */
export function validateLiveMode(): void {
  if (!env.mockMode && !env.githubToken) {
    throw new Error(
      "GITHUB_TOKEN must be set when STELLAROPS_INDEXER_MOCK_MODE is false. " +
        "Set STELLAROPS_INDEXER_MOCK_MODE=true to use mock data instead."
    );
  }
}
