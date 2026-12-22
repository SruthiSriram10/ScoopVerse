// Turns raw MySQL connection errors into plain advice.
export function explainDbError(err, db) {
  const where = `${db.host}:${db.port}`;
  switch (err.code) {
    case "ECONNREFUSED":
      return `MySQL isn't running at ${where}. Start the MySQL service, or fix DB_HOST / DB_PORT in .env.`;
    case "ER_ACCESS_DENIED_ERROR":
      return `MySQL refused the login for user "${db.user}". Check DB_USER and DB_PASSWORD in .env.`;
    case "ER_BAD_DB_ERROR":
      return `The database "${db.database}" doesn't exist yet. Run: npm run db:setup`;
    case "ER_NOT_SUPPORTED_AUTH_MODE":
    case "ERR_UNSUPPORTED_AUTH_PLUGIN":
      return `Your MySQL user uses an old login method. Run in MySQL: ALTER USER '${db.user}'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';`;
    case "ENOTFOUND":
      return `Can't find the host "${db.host}". Check DB_HOST in .env (use localhost for your own computer).`;
    default:
      return `${err.code || "Error"}: ${err.message}`;
  }
}
