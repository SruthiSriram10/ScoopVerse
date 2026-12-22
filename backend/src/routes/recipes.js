import { Router } from "express";
import { pool, withTransaction } from "../db.js";
import { HttpError, wrap, text, int } from "../http.js";
import { requireAuth } from "../middleware/auth.js";
import { priceBuild } from "../lab.js";

const router = Router();
router.use(requireAuth);

async function loadRecipes(where, params) {
  const [recipes] = await pool.query(
    `SELECT id,user_id,name,container,total_price,created_at FROM recipes ${where} ORDER BY created_at DESC, id DESC`, params);
  if (!recipes.length) return [];
  const [items] = await pool.query(
    "SELECT recipe_id,item_type,item_name FROM recipe_items WHERE recipe_id IN (?) ORDER BY position,id",
    [recipes.map((r) => r.id)]);
  return recipes.map((r) => {
    const mine = items.filter((i) => i.recipe_id === r.id);
    const pick = (t) => mine.filter((i) => i.item_type === t).map((i) => i.item_name);
    return {
      id: r.id, userId: r.user_id, name: r.name, container: r.container, totalPrice: r.total_price,
      createdAt: r.created_at, flavours: pick("flavour"), toppings: pick("topping"), sauces: pick("sauce")
    };
  });
}

router.get("/", wrap(async (req, res) => {
  res.json(await loadRecipes("WHERE user_id=?", [req.user.id]));
}));

router.post("/", wrap(async (req, res) => {
  const priced = await priceBuild(req.body);
  const name = text(req.body.name, "Recipe name", { max: 100, optional: true }) || `${priced.build.flavours.join(" + ")} Special`;

  const id = await withTransaction(async (conn) => {
    const [[{ n }]] = await conn.query("SELECT COUNT(*) AS n FROM recipes WHERE user_id=?", [req.user.id]);
    if (n >= 50) throw new HttpError(400, "You can save up to 50 recipes. Delete one first.");
    const [r] = await conn.query("INSERT INTO recipes (user_id,name,container,total_price) VALUES (?,?,?,?)",
      [req.user.id, name, priced.build.container, priced.price]);
    const rows = [
      ...priced.build.flavours.map((n, i) => [r.insertId, "flavour", n, i]),
      ...priced.build.toppings.map((n, i) => [r.insertId, "topping", n, i]),
      ...priced.build.sauces.map((n, i) => [r.insertId, "sauce", n, i])
    ];
    await conn.query("INSERT INTO recipe_items (recipe_id,item_type,item_name,position) VALUES ?", [rows]);
    return r.insertId;
  });
  const [recipe] = await loadRecipes("WHERE id=?", [id]);
  res.status(201).json(recipe);
}));

router.delete("/:id", wrap(async (req, res) => {
  const id = int(req.params.id, "Recipe id");
  // user_id in the WHERE clause means you can only delete your own recipes
  const [r] = await pool.query("DELETE FROM recipes WHERE id=? AND user_id=?", [id, req.user.id]);
  if (!r.affectedRows) throw new HttpError(404, "Recipe not found.");
  res.status(204).end();
}));

export default router;
