/**
 * Central runtime configuration. Values are read once at startup so the rest of
 * the app depends on a typed object, not on `process.env` scattered everywhere.
 */
export interface AppConfig {
  readonly port: number;
  readonly dbFile: string;
  readonly jwtSecret: string;
  readonly corsOrigin: string;
  readonly isDev: boolean;
}

/** The single CORS origin allowed by CONTRACT.md (Vite dev server). */
export const CONTRACT_ORIGIN = "http://localhost:5173";

const DEFAULT_DEV_SECRET = "dev-only-insecure-secret-change-me";

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const isDev = (env.NODE_ENV ?? "development") !== "production";

  // In production a real, non-default JWT secret is mandatory — otherwise the
  // bearer auth is meaningless. Fail fast rather than start insecurely.
  const jwtSecret = env.JWT_SECRET ?? DEFAULT_DEV_SECRET;
  if (!isDev && (!env.JWT_SECRET || jwtSecret === DEFAULT_DEV_SECRET)) {
    throw new Error(
      "JWT_SECRET must be set to a non-default value in production",
    );
  }

  // CORS is hard-locked to the contract origin. CONTRACT.md mandates exactly
  // http://localhost:5173, so no env override is honored — arbitrary origins
  // (including "*" or any concrete host like https://evil.example) can never
  // be reflected back.
  return {
    port: Number(env.PORT ?? 8787),
    dbFile: env.DB_FILE ?? "data.db",
    jwtSecret,
    corsOrigin: CONTRACT_ORIGIN,
    isDev,
  };
}
