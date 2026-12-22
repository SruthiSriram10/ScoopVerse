import { Router } from "express";
import crypto from "node:crypto";
import { pool, withTransaction } from "../db.js";
import { HttpError, wrap, int } from "../http.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { priceBuild } from "../lab.js";

const router = Router();
const STATUSES = ["Preparing", "Ready", "Delivered", "Cancelled"];
const METHODS = ["upi", "card", "cod"];

async function loadOrders(where, params) {
  const [orders] = await pool.query(
    `SELECT o.id,o.user_id,o.status,o.total,o.created_at,o.payment_method,o.payment_status,o.payment_ref,u.name AS user_name
       FROM orders o JOIN users u ON u.id=o.user_id ${where} ORDER BY o.created_at DESC, o.id DESC`, params);
  if (!orders.length) return [];
  const [items] = await pool.query(
    "SELECT order_id,flavour_id,name,price,quantity,build FROM order_items WHERE order_id IN (?) ORDER BY id",
    [orders.map((o) => o.id)]);
  return orders.map((o) => ({
    id: o.id, userId: o.user_id, userName: o.user_name, status: o.status, total: o.total, createdAt: o.created_at,
    payment: { method: o.payment_method, status: o.payment_status, reference: o.payment_ref },
    items: items.filter((i) => i.order_id === o.id).map((i) => ({
      flavourId: i.flavour_id, name: i.name, price: i.price, quantity: i.quantity,
      ...(i.build ? { build: typeof i.build === "string" ? JSON.parse(i.build) : i.build } : {})
    }))
  }));
}

router.get("/", requireAuth, wrap(async (req, res) => {
  res.json(await loadOrders("WHERE o.user_id=?", [req.user.id]));
}));

router.get("/all", requireAdmin, wrap(async (_req, res) => {
  res.json(await loadOrders("", []));
}));

/*
  Place an order.
  Body: { items: [ { flavourId, quantity } | { build: {flavours,toppings,sauces,container}, quantity } ],
          payment: { method: "upi" | "card" | "cod" } }
  Card numbers and UPI ids never reach this server. In this demo the payment is simulated in the
  browser; with a real gateway (Razorpay, Stripe...) you would verify its signed confirmation here
  before marking the order paid.
  Prices come from the database. Stock is locked and checked inside one transaction,
  so two customers can never buy the last scoop at the same time.
*/
router.post("/", requireAuth, wrap(async (req, res) => {
  const raw = req.body.items;
  if (!Array.isArray(raw) || raw.length === 0) throw new HttpError(400, "Your cart is empty.");
  if (raw.length > 30) throw new HttpError(400, "Too many different items in one order.");

  const lines = raw.map((it) => ({
    flavourId: it.flavourId === undefined || it.flavourId === null ? null : int(it.flavourId, "Flavour id"),
    build: it.build,
    quantity: int(it.quantity, "Quantity", { min: 1, max: 50 })
  }));
  if (lines.some((l) => l.flavourId === null && !l.build)) throw new HttpError(400, "Each item needs a flavourId or a build.");

  const method = req.body.payment?.method;
  if (!METHODS.includes(method)) throw new HttpError(400, "Choose a payment method: UPI, card or cash on delivery.");
  const paid = method !== "cod";
  const reference = paid ? `SV-${crypto.randomBytes(5).toString("hex").toUpperCase()}` : null;

  const orderId = await withTransaction(async (conn) => {
    // Lock the flavour rows in id order (avoids deadlocks) and total the quantity per flavour.
    const need = new Map();
    lines.filter((l) => l.flavourId !== null).forEach((l) => need.set(l.flavourId, (need.get(l.flavourId) || 0) + l.quantity));
    const ids = [...need.keys()].sort((a, b) => a - b);
    const flavours = new Map();
    if (ids.length) {
      const [rows] = await conn.query("SELECT id,name,price,stock FROM flavours WHERE id IN (?) ORDER BY id FOR UPDATE", [ids]);
      rows.forEach((r) => flavours.set(r.id, r));
    }
    for (const [id, qty] of need) {
      const f = flavours.get(id);
      if (!f) throw new HttpError(404, `Flavour #${id} no longer exists.`);
      if (f.stock < qty) throw new HttpError(409, `Only ${f.stock} of ${f.name} left in stock.`);
    }

    const items = [];
    for (const l of lines) {
      if (l.flavourId !== null) {
        const f = flavours.get(l.flavourId);
        items.push([f.id, f.name, f.price, l.quantity, null]);
      } else {
        const priced = await priceBuild(l.build, conn);
        items.push([null, `Custom Scoop - ${priced.build.flavours.join(", ")}`, priced.price, l.quantity, JSON.stringify(priced.build)]);
      }
    }
    const total = Math.round(items.reduce((s, i) => s + i[2] * i[3], 0) * 100) / 100;

    const [o] = await conn.query(
      "INSERT INTO orders (user_id,status,total,payment_method,payment_status,payment_ref) VALUES (?,?,?,?,?,?)",
      [req.user.id, "Preparing", total, method, paid ? "paid" : "pending", reference]);
    await conn.query("INSERT INTO order_items (order_id,flavour_id,name,price,quantity,build) VALUES ?",
      [items.map((i) => [o.insertId, ...i])]);

    for (const [id, qty] of need) {
      await conn.query("UPDATE flavours SET stock = stock - ? WHERE id=?", [qty, id]);
      await conn.query("INSERT INTO inventory_logs (flavour_id,quantity,type) VALUES (?,?,'sale')", [id, qty]);
    }
    return o.insertId;
  });

  const [order] = await loadOrders("WHERE o.id=?", [orderId]);
  res.status(201).json(order);
}));

// Admin moves an order along. Cancelling puts the stock back.
router.patch("/:id/status", requireAdmin, wrap(async (req, res) => {
  const id = int(req.params.id, "Order id");
  const status = req.body.status;
  if (!STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${STATUSES.join(", ")}.`);

  await withTransaction(async (conn) => {
    const [[order]] = await conn.query("SELECT id,status FROM orders WHERE id=? FOR UPDATE", [id]);
    if (!order) throw new HttpError(404, "Order not found.");
    if (order.status === status) return;

    if (status === "Cancelled") {
      const [items] = await conn.query("SELECT flavour_id,quantity FROM order_items WHERE order_id=? AND flavour_id IS NOT NULL", [id]);
      for (const i of items) {
        await conn.query("UPDATE flavours SET stock = stock + ? WHERE id=?", [i.quantity, i.flavour_id]);
        await conn.query("INSERT INTO inventory_logs (flavour_id,quantity,type) VALUES (?,?,'restock')", [i.flavour_id, i.quantity]);
      }
    } else if (order.status === "Cancelled") {
      throw new HttpError(409, "A cancelled order can't be reopened. Ask the customer to order again.");
    }
    // Cancelling a paid order marks it refunded. Delivering a cash order means the cash was collected.
    const payment = status === "Cancelled"
      ? "payment_status = IF(payment_status='paid','refunded',payment_status)"
      : status === "Delivered" ? "payment_status = IF(payment_status='pending','paid',payment_status)" : "payment_status = payment_status";
    await conn.query(`UPDATE orders SET status=?, ${payment} WHERE id=?`, [status, id]);
  });

  const [order] = await loadOrders("WHERE o.id=?", [id]);
  res.json(order);
}));

export default router;
