import mysql from "mysql2/promise";
import { config } from "./config.js";

// One shared connection pool for the whole app.
export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // DECIMAL columns come back as numbers, not strings
  timezone: "Z",        // store and read everything as UTC
  charset: "utf8mb4"
});

// Run a callback inside a transaction; rolls back if it throws.
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
