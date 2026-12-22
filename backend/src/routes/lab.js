import { Router } from "express";
import { pool } from "../db.js";
import { wrap } from "../http.js";

const router = Router();

// Everything ScoopLab needs to draw its menu, with prices.
router.get("/menu", wrap(async (_req, res) => {
  const [flavours] = await pool.query("SELECT name,emoji,price FROM lab_flavours ORDER BY id");
  const [tp] = await pool.query("SELECT name,emoji,price,kind FROM toppings ORDER BY id");
  const [containers] = await pool.query("SELECT name,emoji,price FROM containers ORDER BY id");
  res.json({
    flavours,
    toppings: tp.filter((x) => x.kind === "topping").map(({ kind, ...r }) => r),
    sauces: tp.filter((x) => x.kind === "sauce").map(({ kind, ...r }) => r),
    containers
  });
}));

export default router;
