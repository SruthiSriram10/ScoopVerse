import { Router } from "express";
import { pool, withTransaction } from "../db.js";
import { HttpError, wrap, int, toFlavour } from "../http.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAdmin);

router.get("/", wrap(async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT l.id,l.flavour_id,f.name AS flavour_name,l.quantity,l.type,l.created_at FROM inventory_logs l JOIN flavours f ON f.id=l.flavour_id ORDER BY l.created_at DESC, l.id DESC LIMIT 500");
  res.json(rows.map((r) => ({
    id: r.id, flavourId: r.flavour_id, flavourName: r.flavour_name, quantity: r.quantity, type: r.type, date: r.created_at
  })));
}));

async function adjust(req, res, type) {
  const flavourId = int(req.body.flavourId, "Flavour id");
  const quantity = int(req.body.quantity, "Quantity", { min: 1, max: 100000 });

  const flavour = await withTransaction(async (conn) => {
    const [[f]] = await conn.query("SELECT * FROM flavours WHERE id=? FOR UPDATE", [flavourId]);
    if (!f) throw new HttpError(404, "Flavour not found.");
    if (type === "waste" && quantity > f.stock) throw new HttpError(409, `Only ${f.stock} in stock.`);
    const delta = type === "restock" ? quantity : -quantity;
    await conn.query("UPDATE flavours SET stock = stock + ? WHERE id=?", [delta, flavourId]);
    await conn.query("INSERT INTO inventory_logs (flavour_id,quantity,type) VALUES (?,?,?)", [flavourId, quantity, type]);
    return { ...f, stock: f.stock + delta };
  });
  res.json(toFlavour(flavour));
}

router.post("/restock", wrap((req, res) => adjust(req, res, "restock")));
router.post("/waste", wrap((req, res) => adjust(req, res, "waste")));

export default router;
