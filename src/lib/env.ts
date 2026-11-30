import fs from "fs";
import path from "path";

export type ProviderKeyName =
  | "WISPR_FLOW_API_KEY"
  | "GEMINI_API_KEY"
  | "OPENAI_API_KEY";

function readLocalEnvValue(keyName: ProviderKeyName): string {
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) return "";
    const content = fs.readFileSync(envPath, "utf8");
    const match = content.match(new RegExp(`^${keyName}=(.*)$`, "m"));
    return match?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
  } catch {
    return "";
  }
}

/**
 * Resolves an optional provider key cleanly:
 * request-scoped override -> local .env.local (for local overrides) -> process.env.
 */
export function resolveProviderKey(
  keyName: ProviderKeyName,
  override?: string
): string {
  if (override?.trim()) return override.trim();
  const localVal = readLocalEnvValue(keyName);
  if (localVal) return localVal;
  return process.env[keyName]?.trim() || "";
}

export function getProviderCapabilities() {
  return {
    wisprFlowConfigured: Boolean(resolveProviderKey("WISPR_FLOW_API_KEY")),
    geminiConfigured: Boolean(resolveProviderKey("GEMINI_API_KEY")),
    openaiConfigured: Boolean(resolveProviderKey("OPENAI_API_KEY")),
  };
}
