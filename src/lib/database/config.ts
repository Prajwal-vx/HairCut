/** TLS is enabled and certificate-verified by default for database connections. */
export function databaseSslConfig(mode = process.env.DATABASE_SSL) {
  return mode?.trim().toLowerCase() === "disable"
    ? false
    : { rejectUnauthorized: true };
}
