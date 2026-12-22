// Creates the database + tables, then loads demo data when the shop is empty.
//   npm run db:setup           create tables and seed (safe to re-run)
//   npm run db:reset           DROP the database first, then rebuild it
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { config } from "../src/config.js";
import { explainDbError } from "../src/dbHelp.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const dbName = config.db.database;
if (!/^[A-Za-z0-9_]+$/.test(dbName)) throw new Error("DB_NAME may only contain letters, digits and underscores.");

const reset = process.argv.includes("--reset");

let root;
try {
  root = await mysql.createConnection({
    host: config.db.host, port: config.db.port, user: config.db.user, password: config.db.password,
    multipleStatements: true, timezone: "Z", charset: "utf8mb4"
  });
} catch (err) {
  console.error("Could not connect to MySQL.");
  console.error(explainDbError(err, config.db));
  process.exit(1);
}

if (reset) {
  await root.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
  console.log(`Dropped database ${dbName}`);
}

const schema = fs.readFileSync(path.join(here, "schema.sql"), "utf8")
  .replace(/CREATE DATABASE IF NOT EXISTS scoopverse/, `CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
  .replace(/USE scoopverse;/, `USE \`${dbName}\`;`);
await root.query(schema);

// Databases created before payments existed get the new columns added.
const [cols] = await root.query(
  "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='orders'", [dbName]);
if (!cols.some((c) => c.COLUMN_NAME === "payment_method")) {
  await root.query(`ALTER TABLE \`${dbName}\`.orders
    ADD COLUMN payment_method ENUM('upi','card','cod') NOT NULL DEFAULT 'cod' AFTER total,
    ADD COLUMN payment_status ENUM('pending','paid','refunded') NOT NULL DEFAULT 'pending' AFTER payment_method,
    ADD COLUMN payment_ref VARCHAR(40) NULL AFTER payment_status`);
  await root.query(`UPDATE \`${dbName}\`.orders SET payment_status='paid' WHERE status='Delivered'`);
  console.log("Upgraded orders table with payment columns");
}
console.log("Tables ready");

const [[{ n: flavourCount }]] = await root.query("SELECT COUNT(*) AS n FROM flavours");
if (flavourCount > 0) {
  console.log("Data already present, skipping seed. (Use `npm run db:reset` to start over.)");
  await root.end();
  process.exit(0);
}

/* ---------- users ---------- */
const hash = (p) => bcrypt.hashSync(p, 10);
const users = [
  ["Shop Admin", "admin@scoopverse.com", "admin123", "admin", 0],
  ["Demo Customer", "customer@scoopverse.com", "customer123", "customer", 20],
  ["Aarav", "aarav@scoopverse.com", "demo123", "customer", 90],
  ["Diya", "diya@scoopverse.com", "demo123", "customer", 60],
  ["Kabir", "kabir@scoopverse.com", "demo123", "customer", 40]
];
await root.query("INSERT INTO users (name,email,password_hash,role,points) VALUES ?",
  [users.map(([n, e, p, r, pts]) => [n, e, hash(p), r, pts])]);

/* ---------- menu flavours ---------- */
const flavours = JSON.parse(fs.readFileSync(path.join(here, "seed-flavours.json"), "utf8"));
await root.query("INSERT INTO flavours (id,name,price,category,stock,description,image) VALUES ?",
  [flavours.map((f) => [f.id, f.name, f.price, f.category, f.stock, f.description, f.image])]);

/* ---------- ScoopLab ingredients ---------- */
await root.query("INSERT INTO lab_flavours (name,emoji,price) VALUES ?", [[
  ["Strawberry", "🍓", 40], ["Chocolate", "🍫", 45], ["Vanilla", "🍦", 35],
  ["Mango", "🥭", 40], ["Blueberry", "🫐", 45], ["Butterscotch", "🍯", 40]
]]);
await root.query("INSERT INTO toppings (name,emoji,price,kind) VALUES ?", [[
  ["Chocolate Chips", "🍫", 15, "topping"], ["Sprinkles", "🌈", 10, "topping"], ["Cherries", "🍒", 15, "topping"],
  ["Oreo Crumbs", "🍪", 20, "topping"], ["Almonds", "🥜", 15, "topping"],
  ["Chocolate Sauce", "🍫", 15, "sauce"], ["Strawberry Sauce", "🍓", 15, "sauce"], ["Caramel Sauce", "🍯", 20, "sauce"]
]]);
await root.query("INSERT INTO containers (name,emoji,price) VALUES ?", [[["Cup", "🥤", 10], ["Waffle Cone", "🍦", 20]]]);

/* ---------- MysteryScoop challenges ---------- */
const mystery = [
  ["Strawberry", "🍓", "I am a sweet red fruit, loved in summer.", ["Strawberry", "Mango", "Vanilla", "Blueberry"]],
  ["Chocolate", "🍫", "I am rich, brown and made for chocolate lovers.", ["Vanilla", "Chocolate", "Mango", "Butterscotch"]],
  ["Mango", "🥭", "I am a tropical yellow fruit, known as the king of fruits.", ["Blueberry", "Strawberry", "Mango", "Chocolate"]],
  ["Vanilla", "🍦", "I am a classic creamy flavour, often used in milkshakes.", ["Vanilla", "Chocolate", "Mango", "Strawberry"]],
  ["Blueberry", "🫐", "I am a small blue-purple berry with a sweet and tangy taste.", ["Mango", "Blueberry", "Vanilla", "Chocolate"]],
  ["Butterscotch", "🍯", "I have a buttery caramel-like taste and a crunchy twist.", ["Strawberry", "Vanilla", "Butterscotch", "Blueberry"]]
];
await root.query("INSERT INTO mystery_challenges (name,emoji,hint,options) VALUES ?",
  [mystery.map(([n, e, h, o]) => [n, e, h, JSON.stringify(o)])]);

/* ---------- two weeks of demo sales (so charts and the forecast have data) ---------- */
const weights = [1, 2, 3, 4, 5, 6];
let orderCount = 0;
for (let daysAgo = 14; daysAgo >= 1; daysAgo--) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  const weekend = [0, 6].includes(date.getUTCDay());
  const count = (weekend ? 5 : 3) + (daysAgo % 3);
  for (let n = 0; n < count; n++) {
    const base = flavours[(daysAgo * 7 + n * 3) % 6];
    const weighted = flavours[weights[(daysAgo + n) % 6] - 1] || base;
    const pick = n % 2 === 0 ? weighted : base;
    const quantity = 1 + ((daysAgo + n) % 3);
    const userId = 3 + (n % 3);
    const method = ["upi", "card", "cod"][(daysAgo + n) % 3];
    const [{ insertId }] = await root.query(
      "INSERT INTO orders (user_id,status,total,payment_method,payment_status,payment_ref,created_at) VALUES (?,?,?,?,?,?,?)",
      [userId, "Delivered", pick.price * quantity, method, "paid", method === "cod" ? null : `SV-DEMO${orderCount + 1}`, date]);
    await root.query("INSERT INTO order_items (order_id,flavour_id,name,price,quantity) VALUES (?,?,?,?,?)",
      [insertId, pick.id, pick.name, pick.price, quantity]);
    await root.query("INSERT INTO inventory_logs (flavour_id,quantity,type,created_at) VALUES (?,?,?,?)",
      [pick.id, quantity, "sale", date]);
    orderCount++;
  }
}
await root.query("INSERT INTO inventory_logs (flavour_id,quantity,type) VALUES (1,3,'waste'),(4,2,'waste')");

console.log(`Seeded: ${users.length} users, ${flavours.length} flavours, ${orderCount} demo orders.`);
console.log("Demo logins: admin@scoopverse.com / admin123   customer@scoopverse.com / customer123");
await root.end();
