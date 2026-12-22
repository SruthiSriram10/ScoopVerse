import { Router } from "express";
import { pool } from "../db.js";
import { wrap } from "../http.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

/*
  Same numbers the dashboard charts need:
   - totals and best-selling flavours
   - revenue and orders for each of the last 14 days
   - a simple demand forecast: average units per day over the last 7 days, projected over the next 7
  Cancelled orders are ignored.
*/
router.get("/", requireAdmin, wrap(async (_req, res) => {
  const [[totals]] = await pool.query(
    "SELECT COUNT(*) AS orders, COALESCE(SUM(total),0) AS revenue FROM orders WHERE status <> 'Cancelled'");

  const [flavours] = await pool.query("SELECT id,name,stock FROM flavours ORDER BY id");
  const [unitRows] = await pool.query(
    `SELECT oi.flavour_id, SUM(oi.quantity) AS units
       FROM order_items oi JOIN orders o ON o.id=oi.order_id
      WHERE o.status <> 'Cancelled' AND oi.flavour_id IS NOT NULL GROUP BY oi.flavour_id`);
  const units = new Map(unitRows.map((r) => [r.flavour_id, Number(r.units)]));
  const flavourRanking = flavours
    .map((f) => ({ name: f.name, units: units.get(f.id) || 0 }))
    .sort((a, b) => b.units - a.units);

  // last 14 days (UTC days, today included)
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - 13);
  start.setUTCHours(0, 0, 0, 0);
  const [recent] = await pool.query(
    "SELECT id,total,created_at FROM orders WHERE status <> 'Cancelled' AND created_at >= ?", [start]);

  const daily = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = dayKey(d);
    const day = recent.filter((o) => dayKey(o.created_at) === key);
    daily.push({
      date: key,
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
      revenue: day.reduce((s, o) => s + o.total, 0),
      orders: day.length
    });
  }
  const sum = (arr, k) => arr.reduce((s, d) => s + d[k], 0);
  const weekly = [
    { label: "Last week", revenue: sum(daily.slice(0, 7), "revenue"), orders: sum(daily.slice(0, 7), "orders") },
    { label: "This week", revenue: sum(daily.slice(7), "revenue"), orders: sum(daily.slice(7), "orders") }
  ];

  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 7);
  const [weekRows] = await pool.query(
    `SELECT oi.flavour_id, SUM(oi.quantity) AS units
       FROM order_items oi JOIN orders o ON o.id=oi.order_id
      WHERE o.status <> 'Cancelled' AND oi.flavour_id IS NOT NULL AND o.created_at >= ? GROUP BY oi.flavour_id`, [since]);
  const week = new Map(weekRows.map((r) => [r.flavour_id, Number(r.units)]));
  const forecast = flavours.map((f) => {
    const perDay = (week.get(f.id) || 0) / 7;
    const next7 = Math.round(perDay * 7);
    return {
      id: f.id, name: f.name, perDay: Math.round(perDay * 10) / 10, next7,
      stock: f.stock, shortfall: Math.max(0, next7 - f.stock)
    };
  });

  res.json({ totalOrders: totals.orders, totalRevenue: totals.revenue, flavourRanking, daily, weekly, forecast });
}));

export default router;
