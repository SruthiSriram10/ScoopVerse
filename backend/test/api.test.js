// End-to-end API tests. They build a throwaway database (scoopverse_test), so your real data is untouched.
//   npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

process.env.NODE_ENV = "test";
process.env.DB_NAME = "scoopverse_test";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
execFileSync("node", ["database/setup.js", "--reset"], { cwd: root, env: process.env, stdio: "pipe" });

const { app } = await import("../src/app.js");
const { pool } = await import("../src/db.js");

let server, base;
before(async () => {
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}/api`;
});
after(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

async function call(method, url, { token, body } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = res.status === 204 ? null : await res.json();
  return { status: res.status, data };
}
const login = async (email, password) => (await call("POST", "/auth/login", { body: { email, password } })).data.token;

test("health check reaches the database", async () => {
  const r = await call("GET", "/health");
  assert.equal(r.status, 200);
  assert.equal(r.data.db, "connected");
});

test("auth: register, duplicate, login, me, wrong password", async () => {
  const reg = await call("POST", "/auth/register", { body: { name: "Tester", email: "Tester@Example.com", password: "secret1" } });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.email, "tester@example.com");
  assert.equal(reg.data.user.role, "customer");
  assert.ok(reg.data.token);
  assert.equal(reg.data.user.password_hash, undefined);

  assert.equal((await call("POST", "/auth/register", { body: { name: "T", email: "tester@example.com", password: "secret1" } })).status, 409);
  assert.equal((await call("POST", "/auth/register", { body: { name: "T", email: "bad", password: "secret1" } })).status, 400);
  assert.equal((await call("POST", "/auth/register", { body: { name: "T", email: "x@y.com", password: "123" } })).status, 400);

  const bad = await call("POST", "/auth/login", { body: { email: "tester@example.com", password: "nope" } });
  assert.equal(bad.status, 401);
  const ok = await call("POST", "/auth/login", { body: { email: "tester@example.com", password: "secret1" } });
  assert.equal(ok.status, 200);
  const me = await call("GET", "/auth/me", { token: ok.data.token });
  assert.equal(me.data.user.name, "Tester");
  assert.equal((await call("GET", "/auth/me")).status, 401);
});

test("a visitor cannot make themselves admin", async () => {
  const r = await call("POST", "/auth/register", { body: { name: "Sneaky", email: "sneaky@example.com", password: "secret1", role: "admin" } });
  assert.equal(r.data.user.role, "customer");
});

test("flavours: public list, admin-only changes, validation, duplicates", async () => {
  const list = await call("GET", "/flavours");
  assert.equal(list.data.length, 16);

  const admin = await login("admin@scoopverse.com", "admin123");
  const customer = await login("customer@scoopverse.com", "customer123");
  const body = { name: "Test Swirl", price: 80, stock: 12, category: "Fruity", description: "x" };

  assert.equal((await call("POST", "/flavours", { body })).status, 401);
  assert.equal((await call("POST", "/flavours", { token: customer, body })).status, 403);
  assert.equal((await call("POST", "/flavours", { token: admin, body: { ...body, price: 0 } })).status, 400);
  assert.equal((await call("POST", "/flavours", { token: admin, body: { ...body, stock: -1 } })).status, 400);

  const created = await call("POST", "/flavours", { token: admin, body });
  assert.equal(created.status, 201);
  assert.equal((await call("POST", "/flavours", { token: admin, body })).status, 409);

  const id = created.data.id;
  const upd = await call("PUT", `/flavours/${id}`, { token: admin, body: { ...body, price: 90 } });
  assert.equal(upd.data.price, 90);
  assert.equal((await call("DELETE", `/flavours/${id}`, { token: admin })).status, 204);
  assert.equal((await call("GET", `/flavours/${id}`)).status, 404);
});

test("orders: server prices, stock drops, sale is logged, my-orders only shows mine", async () => {
  const token = await login("customer@scoopverse.com", "customer123");
  const before = (await call("GET", "/flavours/1")).data.stock;

  const order = await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [{ flavourId: 1, quantity: 2, price: 1 }] } });
  assert.equal(order.status, 201);
  assert.equal(order.data.total, 198); // 2 x 99, the client-sent price of 1 is ignored
  assert.equal(order.data.status, "Preparing");
  assert.equal((await call("GET", "/flavours/1")).data.stock, before - 2);

  const mine = await call("GET", "/orders", { token });
  assert.equal(mine.data.length, 1);
  assert.equal(mine.data[0].items[0].name, "Strawberry Bliss");

  const admin = await login("admin@scoopverse.com", "admin123");
  const logs = await call("GET", "/inventory", { token: admin });
  assert.equal(logs.data[0].type, "sale");
  assert.equal(logs.data[0].quantity, 2);
});

test("payments: method is required, online = paid with reference, cash = pending, cancel refunds", async () => {
  const admin = await login("admin@scoopverse.com", "admin123");
  const token = await login("customer@scoopverse.com", "customer123");
  const items = [{ flavourId: 7, quantity: 1 }];

  const none = await call("POST", "/orders", { token, body: { items } });
  assert.equal(none.status, 400);
  assert.match(none.data.error, /payment method/i);
  assert.equal((await call("POST", "/orders", { token, body: { items, payment: { method: "bitcoin" } } })).status, 400);

  const upi = await call("POST", "/orders", { token, body: { items, payment: { method: "upi", upiId: "me@okaxis" } } });
  assert.equal(upi.data.payment.method, "upi");
  assert.equal(upi.data.payment.status, "paid");
  assert.match(upi.data.payment.reference, /^SV-[0-9A-F]{10}$/);

  const cod = await call("POST", "/orders", { token, body: { items, payment: { method: "cod" } } });
  assert.equal(cod.data.payment.status, "pending");
  assert.equal(cod.data.payment.reference, null);

  // delivering a cash order collects the cash; cancelling a paid order refunds it
  const delivered = await call("PATCH", `/orders/${cod.data.id}/status`, { token: admin, body: { status: "Delivered" } });
  assert.equal(delivered.data.payment.status, "paid");
  const cancelled = await call("PATCH", `/orders/${upi.data.id}/status`, { token: admin, body: { status: "Cancelled" } });
  assert.equal(cancelled.data.payment.status, "refunded");

  // card details are never stored
  const [cols] = await pool.query("SHOW COLUMNS FROM orders");
  assert.ok(!cols.some((c) => /card|upi_id|cvv/i.test(c.Field)));
});

test("orders: out-of-stock and bad input are rejected without side effects", async () => {
  const token = await login("customer@scoopverse.com", "customer123");
  const stock = (await call("GET", "/flavours/6")).data.stock; // 5 in stock
  const r = await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [{ flavourId: 2, quantity: 1 }, { flavourId: 6, quantity: stock + 1 }] } });
  assert.equal(r.status, 409);
  assert.match(r.data.error, /left in stock/);
  assert.equal((await call("GET", "/flavours/6")).data.stock, stock);
  assert.equal((await call("GET", "/flavours/2")).data.stock, 32); // first line was rolled back too

  assert.equal((await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [] } })).status, 400);
  assert.equal((await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [{ flavourId: 1, quantity: 0 }] } })).status, 400);
  assert.equal((await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [{ flavourId: 999, quantity: 1 }] } })).status, 404);
  assert.equal((await call("POST", "/orders", { body: { payment: { method: "cod" }, items: [{ flavourId: 1, quantity: 1 }] } })).status, 401);
});

test("orders: two buyers racing for the last stock, only one wins", async () => {
  const admin = await login("admin@scoopverse.com", "admin123");
  const a = await login("customer@scoopverse.com", "customer123");
  const b = await login("aarav@scoopverse.com", "demo123");
  const f = await call("POST", "/flavours", { token: admin, body: { name: "Last One", price: 50, stock: 1, category: "Classic" } });
  const items = [{ flavourId: f.data.id, quantity: 1 }];
  const [r1, r2] = await Promise.all([
    call("POST", "/orders", { token: a, body: { payment: { method: "cod" }, items } }),
    call("POST", "/orders", { token: b, body: { payment: { method: "cod" }, items } })
  ]);
  assert.deepEqual([r1.status, r2.status].sort(), [201, 409]);
  assert.equal((await call("GET", `/flavours/${f.data.id}`)).data.stock, 0);
});

test("ScoopLab: custom scoop is priced from the database, recipes save and delete", async () => {
  const token = await login("customer@scoopverse.com", "customer123");
  const build = { flavours: ["Strawberry", "Vanilla"], toppings: ["Sprinkles"], sauces: ["Caramel Sauce"], container: "Waffle Cone" };
  // 40 + 35 + 10 + 20 + 20 = 125

  const recipe = await call("POST", "/recipes", { token, body: { ...build, name: "My Fave", totalPrice: 1 } });
  assert.equal(recipe.status, 201);
  assert.equal(recipe.data.totalPrice, 125);
  assert.deepEqual(recipe.data.flavours, ["Strawberry", "Vanilla"]);
  assert.equal((await call("GET", "/recipes", { token })).data.length, 1);

  const order = await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [{ build, quantity: 2 }] } });
  assert.equal(order.status, 201);
  assert.equal(order.data.total, 250);
  assert.equal(order.data.items[0].flavourId, null);
  assert.deepEqual(order.data.items[0].build.toppings, ["Sprinkles"]);

  assert.equal((await call("POST", "/recipes", { token, body: { ...build, flavours: ["Strawberry", "Vanilla", "Mango", "Chocolate"] } })).status, 400);
  assert.equal((await call("POST", "/recipes", { token, body: { ...build, flavours: ["Pineapple"] } })).status, 400);
  assert.equal((await call("POST", "/recipes", { token, body: { ...build, container: "Bucket" } })).status, 400);

  // someone else's token cannot delete it
  const other = await login("aarav@scoopverse.com", "demo123");
  assert.equal((await call("DELETE", `/recipes/${recipe.data.id}`, { token: other })).status, 404);
  assert.equal((await call("DELETE", `/recipes/${recipe.data.id}`, { token })).status, 204);
});

test("inventory: restock, waste, over-waste blocked, admin only", async () => {
  const admin = await login("admin@scoopverse.com", "admin123");
  const customer = await login("customer@scoopverse.com", "customer123");
  assert.equal((await call("POST", "/inventory/restock", { token: customer, body: { flavourId: 6, quantity: 5 } })).status, 403);

  const stock = (await call("GET", "/flavours/6")).data.stock;
  const up = await call("POST", "/inventory/restock", { token: admin, body: { flavourId: 6, quantity: 20 } });
  assert.equal(up.data.stock, stock + 20);
  const down = await call("POST", "/inventory/waste", { token: admin, body: { flavourId: 6, quantity: 3 } });
  assert.equal(down.data.stock, stock + 17);
  const over = await call("POST", "/inventory/waste", { token: admin, body: { flavourId: 6, quantity: 9999 } });
  assert.equal(over.status, 409);
  assert.equal((await call("POST", "/inventory/restock", { token: admin, body: { flavourId: 6, quantity: 0 } })).status, 400);
});

test("order status: admin updates, cancelling restores stock", async () => {
  const admin = await login("admin@scoopverse.com", "admin123");
  const token = await login("customer@scoopverse.com", "customer123");
  const before = (await call("GET", "/flavours/3")).data.stock;
  const order = await call("POST", "/orders", { token, body: { payment: { method: "cod" }, items: [{ flavourId: 3, quantity: 4 }] } });
  assert.equal((await call("GET", "/flavours/3")).data.stock, before - 4);

  assert.equal((await call("PATCH", `/orders/${order.data.id}/status`, { token, body: { status: "Ready" } })).status, 403);
  assert.equal((await call("PATCH", `/orders/${order.data.id}/status`, { token: admin, body: { status: "Nonsense" } })).status, 400);
  assert.equal((await call("PATCH", `/orders/${order.data.id}/status`, { token: admin, body: { status: "Ready" } })).data.status, "Ready");
  await call("PATCH", `/orders/${order.data.id}/status`, { token: admin, body: { status: "Cancelled" } });
  assert.equal((await call("GET", "/flavours/3")).data.stock, before);
  // cancelling twice must not restock twice
  await call("PATCH", `/orders/${order.data.id}/status`, { token: admin, body: { status: "Cancelled" } });
  assert.equal((await call("GET", "/flavours/3")).data.stock, before);

  const all = await call("GET", "/orders/all", { token: admin });
  assert.ok(all.data.length > 65);
  assert.equal((await call("GET", "/orders/all", { token })).status, 403);
});

test("MysteryScoop: server checks answers and awards points; ratings add +5", async () => {
  const token = await login("diya@scoopverse.com", "demo123");
  const me0 = (await call("GET", "/auth/me", { token })).data.user.points;

  const challenges = await call("GET", "/mystery");
  assert.equal(challenges.data.length, 6);
  assert.ok(Array.isArray(challenges.data[0].options));

  const right = await call("POST", "/mystery/answer", { token, body: { name: "Mango", answer: "Mango" } });
  assert.equal(right.data.correct, true);
  assert.equal(right.data.points, me0 + 10);
  const wrong = await call("POST", "/mystery/answer", { token, body: { name: "Mango", answer: "Vanilla" } });
  assert.equal(wrong.data.correct, false);
  assert.equal(wrong.data.awarded, 0);
  const guest = await call("POST", "/mystery/answer", { body: { name: "Mango", answer: "Mango" } });
  assert.equal(guest.data.correct, true);
  assert.equal(guest.data.points, null);

  const rated = await call("POST", "/ratings", { token, body: { flavourName: "Mango Magic", rating: 5, review: "Yum" } });
  assert.equal(rated.status, 201);
  assert.equal(rated.data.points, me0 + 15);
  assert.equal((await call("POST", "/ratings", { token, body: { flavourName: "X", rating: 9, review: "" } })).status, 400);
  assert.equal((await call("POST", "/ratings", { body: { flavourName: "X", rating: 3 } })).status, 401);

  const ratings = await call("GET", "/ratings");
  assert.equal(ratings.data[0].userName, "Diya");
  const board = await call("GET", "/leaderboard");
  assert.equal(board.data[0].name, "Aarav");
  assert.ok(board.data.every((u) => u.name !== "Shop Admin"));
});

test("analytics: shape, totals and forecast; admin only", async () => {
  const admin = await login("admin@scoopverse.com", "admin123");
  const customer = await login("customer@scoopverse.com", "customer123");
  assert.equal((await call("GET", "/analytics", { token: customer })).status, 403);

  const { data } = await call("GET", "/analytics", { token: admin });
  assert.equal(data.daily.length, 14);
  assert.equal(data.weekly.length, 2);
  assert.equal(data.forecast.length, (await call("GET", "/flavours")).data.length);
  assert.ok(data.totalOrders >= 65);
  assert.ok(data.totalRevenue > 0);
  assert.ok(data.flavourRanking[0].units >= data.flavourRanking[1].units);
  const dailyRevenue = data.daily.reduce((s, d) => s + d.revenue, 0);
  assert.ok(dailyRevenue > 0 && dailyRevenue <= data.totalRevenue);
  assert.ok("shortfall" in data.forecast[0]);
});

test("bad JSON and unknown routes return tidy errors", async () => {
  const res = await fetch(base + "/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, "Invalid JSON body.");
  assert.equal((await call("GET", "/nothing-here")).status, 404);
});
