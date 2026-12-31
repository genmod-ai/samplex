import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const CONFIG_DIR = join(homedir(), ".samplex");
const CREDENTIALS_FILE = join(CONFIG_DIR, "credentials.json");
export const PROJECT_CONFIG_FILE = ".samplex.config.json";

interface Credentials {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userEmail: string;
}

export function ensureConfigDir(): void {
  mkdirSync(CONFIG_DIR, { recursive: true, mode: 0o700 });
  chmodSync(CONFIG_DIR, 0o700);
}

export function saveCredentials(credentials: Credentials): void {
  ensureConfigDir();
  writeFileSync(CREDENTIALS_FILE, JSON.stringify(credentials, null, 2), { mode: 0o600 });
}

export function loadCredentials(): Credentials | null {
  if (!existsSync(CREDENTIALS_FILE)) return null;
  try {
    return JSON.parse(readFileSync(CREDENTIALS_FILE, "utf-8"));
  } catch {
    return null;
  }
}

export function clearCredentials(): void {
  rmSync(CREDENTIALS_FILE, { force: true });
}

// --- Project config (.samplex.config.json in project root) ---

export interface ProjectConfig {
  slug?: string;
  name?: string;
  organizationId?: string;
}

function projectConfigPath(): string {
  return resolve(PROJECT_CONFIG_FILE);
}

export function loadProjectConfig(): ProjectConfig | null {
  const path = projectConfigPath();
  let text: string;
  try {
    text = readFileSync(path, "utf-8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
  let config: unknown;
  try {
    config = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    config = undefined;
  }
  // Without this, a damaged file would send an organization's site to the personal account.
  if (typeof config !== "object" || config === null || Array.isArray(config))
    throw new Error(`${PROJECT_CONFIG_FILE} is not correct JSON. Correct the file, or delete it.`);
  const fields = config as Record<string, unknown>;
  for (const key of ["slug", "name", "organizationId"] as const) {
    const value = fields[key] ?? "";
    if (typeof value !== "string")
      throw new Error(`"${key}" in ${PROJECT_CONFIG_FILE} must be text.`);
    // An empty field is the same as no field.
    if (value.trim() === "") delete fields[key];
  }
  return fields;
}

/** Changes the fields that are given; one that is `undefined` is removed from the file. */
export function saveProjectConfig(config: ProjectConfig): void {
  const path = projectConfigPath();
  const existing = loadProjectConfig() || {};
  writeFileSync(path, JSON.stringify({ ...existing, ...config }, null, 2) + "\n");
}
