import { Router } from "express";
import { pool, withTransaction } from "../db.js";
import { HttpError, wrap, int, text } from "../http.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";

const router = Router();
const REVIEW_POINTS = 5;
const MYSTERY_POINTS = 10;

/* ---- MysteryScoop ---- */
router.get("/mystery", wrap(async (_req, res) => {
  const [rows] = await pool.query("SELECT name,emoji,hint,options FROM mystery_challenges ORDER BY id");
  res.json(rows.map((r) => ({ ...r, options: typeof r.options === "string" ? JSON.parse(r.options) : r.options })));
}));

// The server checks the answer and awards the points, so the browser can't just claim them.
router.post("/mystery/answer", optionalAuth, wrap(async (req, res) => {
  const name = text(req.body.name, "Challenge");
  const answer = text(req.body.answer, "Answer");
  const [[challenge]] = await pool.query("SELECT name FROM mystery_challenges WHERE name=?", [name]);
  if (!challenge) throw new HttpError(404, "Challenge not found.");

  const correct = challenge.name === answer;
  let points = null;
  if (correct && req.user) {
    await pool.query("UPDATE users SET points = points + ? WHERE id=?", [MYSTERY_POINTS, req.user.id]);
    const [[u]] = await pool.query("SELECT points FROM users WHERE id=?", [req.user.id]);
    points = u.points;
  }
  res.json({ correct, awarded: correct && req.user ? MYSTERY_POINTS : 0, points });
}));

/* ---- Ratings ---- */
router.get("/ratings", wrap(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT r.id,r.user_id,u.name AS user_name,r.flavour_name,r.rating,r.review,r.created_at
       FROM ratings r JOIN users u ON u.id=r.user_id ORDER BY r.created_at DESC, r.id DESC LIMIT 100`);
  res.json(rows.map((r) => ({
    id: r.id, userId: r.user_id, userName: r.user_name, flavourName: r.flavour_name,
    rating: r.rating, review: r.review, createdAt: r.created_at
  })));
}));

router.post("/ratings", requireAuth, wrap(async (req, res) => {
  const flavourName = text(req.body.flavourName, "Flavour", { max: 100 });
  const rating = int(req.body.rating, "Rating", { min: 1, max: 5 });
  const review = text(req.body.review, "Review", { max: 500, optional: true });

  const result = await withTransaction(async (conn) => {
    const [r] = await conn.query("INSERT INTO ratings (user_id,flavour_name,rating,review) VALUES (?,?,?,?)",
      [req.user.id, flavourName, rating, review]);
    await conn.query("UPDATE users SET points = points + ? WHERE id=?", [REVIEW_POINTS, req.user.id]);
    const [[u]] = await conn.query("SELECT points FROM users WHERE id=?", [req.user.id]);
    return { id: r.insertId, points: u.points };
  });
  res.status(201).json({
    id: result.id, userId: req.user.id, userName: req.user.name, flavourName, rating, review,
    createdAt: new Date().toISOString(), points: result.points
  });
}));

/* ---- Leaderboard ---- */
router.get("/leaderboard", wrap(async (_req, res) => {
  const [rows] = await pool.query("SELECT id,name,points FROM users WHERE role='customer' ORDER BY points DESC, id LIMIT 10");
  res.json(rows);
}));

export default router;
