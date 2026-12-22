import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { config } from "../config.js";
import { HttpError, wrap, text, toUser } from "../http.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", wrap(async (req, res) => {
  const name = text(req.body.name, "Name", { max: 80 });
  const email = text(req.body.email, "Email", { max: 150 }).toLowerCase();
  const password = String(req.body.password || "");
  if (!EMAIL.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (password.length < 6) throw new HttpError(400, "Password must be at least 6 characters.");
  if (password.length > 72) throw new HttpError(400, "Password must be at most 72 characters.");

  // Anyone can register as a customer. Admin signup is a demo switch, off by default.
  const role = req.body.role === "admin" && config.allowAdminSignup ? "admin" : "customer";

  const [[exists]] = await pool.query("SELECT id FROM users WHERE email=?", [email]);
  if (exists) throw new HttpError(409, "An account with this email already exists.");

  const hash = await bcrypt.hash(password, 10);
  try {
    const [r] = await pool.query("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)", [name, email, hash, role]);
    const user = { id: r.insertId, name, email, role, points: 0 };
    res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") throw new HttpError(409, "An account with this email already exists.");
    throw err;
  }
}));

router.post("/login", wrap(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const [[row]] = await pool.query("SELECT * FROM users WHERE email=?", [email]);
  // Same message for unknown email and wrong password, so emails can't be probed.
  const ok = row && (await bcrypt.compare(password, row.password_hash));
  if (!ok) throw new HttpError(401, "Incorrect email or password.");
  const user = toUser(row);
  res.json({ user, token: signToken(user) });
}));

router.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));

export default router;
