import "dotenv/config";

const isProd = process.env.NODE_ENV === "production";

if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET === "change-me")) {
  throw new Error("Set a strong JWT_SECRET in .env before running in production.");
}

export const config = {
  isProd,
  isTest: process.env.NODE_ENV === "test",
  port: Number(process.env.PORT) || 5000,
  clientOrigin: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(","),
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-do-not-use-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  allowAdminSignup: process.env.ALLOW_ADMIN_SIGNUP === "true",
  lowStock: 10,
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "scoopverse"
  }
};
