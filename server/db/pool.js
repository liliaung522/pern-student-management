import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Add it to server/.env");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});
/* export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Neon requires TLS. This setting is suitable for this learning project.
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});  */

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});
