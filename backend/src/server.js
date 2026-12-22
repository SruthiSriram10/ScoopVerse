import { app } from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";
import { explainDbError } from "./dbHelp.js";

try {
  await pool.query("SELECT 1");
} catch (err) {
  console.error("Could not connect to the database.");
  console.error(explainDbError(err, config.db));
  process.exit(1);
}

const server = app.listen(config.port, () => {
  console.log(`ScoopVerse API running on http://localhost:${config.port}`);
});

const shutdown = () => server.close(() => pool.end().then(() => process.exit(0)));
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
