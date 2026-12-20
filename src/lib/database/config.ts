/** TLS is enabled and certificate-verified by default for database connections. */
export function databaseSslConfig(
  mode = process.env.DATABASE_SSL,
  environment = process.env.NODE_ENV,
) {
  if (mode?.trim().toLowerCase() === "disable") {
    if (environment !== "development") {
      throw new Error("DATABASE_SSL=disable is only allowed in development.");
    }
    return false;
  }
  return { rejectUnauthorized: true };
}
