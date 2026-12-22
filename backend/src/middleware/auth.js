import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { pool } from "../db.js";
import { HttpError, wrap } from "../http.js";

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

// Reads "Authorization: Bearer <token>", loads the user, attaches it to req.user.
export const requireAuth = wrap(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "Please log in.");

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again.");
  }
  // Re-read the user so a changed role or deleted account takes effect immediately.
  const [[user]] = await pool.query("SELECT id,name,email,role,points FROM users WHERE id=?", [payload.sub]);
  if (!user) throw new HttpError(401, "Account no longer exists.");
  req.user = user;
  next();
});

export const requireAdmin = [
  requireAuth,
  (req, _res, next) => (req.user.role === "admin" ? next() : next(new HttpError(403, "Admins only.")))
];

// Attaches req.user when a valid token is present, but never blocks the request.
export const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) return next();
  requireAuth(req, res, (err) => (err ? next() : next()));
};
