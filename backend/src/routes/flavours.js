import { Router } from "express";
import { pool } from "../db.js";
import { HttpError, wrap, text, toFlavour } from "../http.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const CATEGORIES = ["Classic", "Fruity", "Chocolate", "Special"];
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600";

function parse(body) {
  const price = Number(body.price);
  const stock = Number(body.stock);
  if (!(price > 0) || price > 100000) throw new HttpError(400, "Price must be greater than zero.");
  if (!Number.isInteger(stock) || stock < 0) throw new HttpError(400, "Stock must be a whole number, zero or more.");
  const category = body.category || "Classic";
  if (!CATEGORIES.includes(category)) throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(", ")}.`);
  return {
    name: text(body.name, "Flavour name"),
    price: Math.round(price * 100) / 100,
    stock,
    category,
    description: text(body.description, "Description", { max: 300, optional: true }) || "A delicious ScoopVerse flavour.",
    image: text(body.image, "Image", { max: 3_000_000, optional: true }) || FALLBACK_IMAGE
  };
}

const duplicate = (err) => {
  if (err.code === "ER_DUP_ENTRY") throw new HttpError(409, "A flavour with this name already exists.");
  throw err;
};

router.get("/", wrap(async (_req, res) => {
  const [rows] = await pool.query("SELECT * FROM flavours ORDER BY id");
  res.json(rows.map(toFlavour));
}));

router.get("/:id", wrap(async (req, res) => {
  const [[row]] = await pool.query("SELECT * FROM flavours WHERE id=?", [req.params.id]);
  if (!row) throw new HttpError(404, "Flavour not found.");
  res.json(toFlavour(row));
}));

router.post("/", requireAdmin, wrap(async (req, res) => {
  const f = parse(req.body);
  try {
    const [r] = await pool.query(
      "INSERT INTO flavours (name,price,category,stock,description,image) VALUES (?,?,?,?,?,?)",
      [f.name, f.price, f.category, f.stock, f.description, f.image]);
    res.status(201).json({ id: r.insertId, ...f });
  } catch (err) { duplicate(err); }
}));

router.put("/:id", requireAdmin, wrap(async (req, res) => {
  const f = parse(req.body);
  try {
    const [r] = await pool.query(
      "UPDATE flavours SET name=?,price=?,category=?,stock=?,description=?,image=? WHERE id=?",
      [f.name, f.price, f.category, f.stock, f.description, f.image, req.params.id]);
    if (!r.affectedRows) throw new HttpError(404, "Flavour not found.");
    res.json({ id: Number(req.params.id), ...f });
  } catch (err) { duplicate(err); }
}));

router.delete("/:id", requireAdmin, wrap(async (req, res) => {
  const [r] = await pool.query("DELETE FROM flavours WHERE id=?", [req.params.id]);
  if (!r.affectedRows) throw new HttpError(404, "Flavour not found.");
  res.status(204).end();
}));

export default router;
