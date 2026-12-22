// Small helpers shared by the routes.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 does not catch rejected promises, so wrap async handlers.
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function int(value, label, { min = 1, max = 1_000_000 } = {}) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new HttpError(400, `${label} must be a whole number between ${min} and ${max}.`);
  }
  return n;
}

export function text(value, label, { min = 1, max = 100, optional = false } = {}) {
  if (value === undefined || value === null || value === "") {
    if (optional) return "";
    throw new HttpError(400, `${label} is required.`);
  }
  const s = String(value).trim();
  if (s.length < min) throw new HttpError(400, `${label} is required.`);
  if (s.length > max) throw new HttpError(400, `${label} must be at most ${max} characters.`);
  return s;
}

export const toFlavour = (r) => ({
  id: r.id, name: r.name, price: r.price, category: r.category,
  stock: r.stock, description: r.description, image: r.image
});

export const toUser = (r) => ({ id: r.id, name: r.name, email: r.email, role: r.role, points: r.points });
