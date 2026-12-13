/**
 * Centralized, validated environment configuration.
 * Isolates process.env access and provides type-safe environment constants.
 */

function getEnvVar(key: string, defaultValue = ""): string {
  return process.env[key]?.trim() ?? defaultValue;
}

export const env = {
  // Runtime environment
  NODE_ENV: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",

  // Authentication & Security
  jwtSecret: getEnvVar("JWT_SECRET"),
  nextAuthSecret: getEnvVar("NEXTAUTH_SECRET"),
  nextAuthUrl: getEnvVar("NEXTAUTH_URL", "http://localhost:3000"),
  cronSecret: getEnvVar("CRON_SECRET"),
  appOrigin: getEnvVar("APP_ORIGIN"),
  siteUrl: getEnvVar("SITE_URL", getEnvVar("APP_ORIGIN", getEnvVar("NEXTAUTH_URL", "http://localhost:3000"))),
  resendApiKey: getEnvVar("RESEND_API_KEY"),
  resendFrom: getEnvVar("RESEND_FROM"),
  contactEmail: getEnvVar("CONTACT_EMAIL"),
  googleSearchConsoleVerification: getEnvVar("GOOGLE_SITE_VERIFICATION"),

  // Google OAuth
  googleClientId: getEnvVar("GOOGLE_CLIENT_ID"),
  googleClientSecret: getEnvVar("GOOGLE_CLIENT_SECRET"),

  // Admin whitelist (comma separated string -> lowercase array)
  adminEmailWhitelist: getEnvVar("ADMIN_EMAIL_WHITELIST")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
} as const;

/**
 * Validates critical environment variables at runtime.
 * Throws an explicit error in production if required secrets are missing.
 */
export function validateEnv(): void {
  if (!env.isProduction) return;

  const required = [
    ["JWT_SECRET", env.jwtSecret],
    ["NEXTAUTH_SECRET", env.nextAuthSecret],
    ["APP_ORIGIN", env.appOrigin],
    ["SITE_URL", env.siteUrl],
    ["NEXTAUTH_URL", env.nextAuthUrl],
    ["DATABASE_URL", process.env.DATABASE_URL?.trim() || ""],
  ] as const;

  for (const [key, value] of required) {
    if (!value) throw new Error(`Missing required environment variable: ${key}`);
  }
  if (env.jwtSecret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters long in production.");
  if (env.nextAuthSecret.length < 32) throw new Error("NEXTAUTH_SECRET must be at least 32 characters long in production.");
  if (env.jwtSecret === env.nextAuthSecret) throw new Error("JWT_SECRET and NEXTAUTH_SECRET must be different.");

  for (const [key, value] of [["APP_ORIGIN", env.appOrigin], ["SITE_URL", env.siteUrl], ["NEXTAUTH_URL", env.nextAuthUrl]] as const) {
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") throw new Error();
    } catch {
      throw new Error(`${key} must be a valid HTTPS URL in production.`);
    }
  }
}
