import { pool } from "./db.js";
import { HttpError } from "./http.js";

const LIMITS = { flavours: 3, toppings: 3, sauces: 2 };

// Validates a ScoopLab build and prices it from the database.
// The browser's price is never trusted.
export async function priceBuild(build, db = pool) {
  if (!build || typeof build !== "object") throw new HttpError(400, "Missing scoop recipe.");

  const [lf] = await db.query("SELECT name,price FROM lab_flavours");
  const [tp] = await db.query("SELECT name,price,kind FROM toppings");
  const [ct] = await db.query("SELECT name,price FROM containers");

  const price = (list, names, label, max, min = 0) => {
    if (!Array.isArray(names)) names = [];
    const unique = [...new Set(names.map(String))];
    if (unique.length < min) throw new HttpError(400, `Pick at least ${min} ${label}.`);
    if (unique.length > max) throw new HttpError(400, `You can pick at most ${max} ${label}.`);
    let sum = 0;
    for (const n of unique) {
      const row = list.find((x) => x.name === n);
      if (!row) throw new HttpError(400, `Unknown ${label.replace(/s$/, "")}: ${n}.`);
      sum += row.price;
    }
    return { names: unique, sum };
  };

  const f = price(lf, build.flavours, "flavours", LIMITS.flavours, 1);
  const t = price(tp.filter((x) => x.kind === "topping"), build.toppings, "toppings", LIMITS.toppings);
  const s = price(tp.filter((x) => x.kind === "sauce"), build.sauces, "sauces", LIMITS.sauces);
  const container = ct.find((c) => c.name === build.container);
  if (!container) throw new HttpError(400, "Choose a container: " + ct.map((c) => c.name).join(" or ") + ".");

  return {
    price: f.sum + t.sum + s.sum + container.price,
    build: { flavours: f.names, toppings: t.names, sauces: s.names, container: container.name }
  };
}
