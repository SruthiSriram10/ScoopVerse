/*
  ScoopVerse data layer.

  Everything the UI needs (users, flavours, recipes, orders, ratings,
  inventory logs) goes through the functions in this file. Right now they
  persist in localStorage so the frontend works on its own. When your Express
  + MySQL routes are ready, replace the body of each function with a fetch()
  call to the matching endpoint and keep the same return values; no page
  needs to change.

    getFlavours()      -> GET    /api/flavours
    saveFlavour()      -> POST/PUT /api/flavours
    deleteFlavour()    -> DELETE /api/flavours/:id
    registerUser()     -> POST   /api/auth/register
    loginUser()        -> POST   /api/auth/login
    saveRecipe()       -> POST   /api/recipes
    placeOrder()       -> POST   /api/orders
    addRating()        -> POST   /api/ratings
    getInventoryLogs() -> GET    /api/inventory
*/

import { flavourImage } from "./flavourArt.js";

const KEY = "scoopverse_db_v5";


// Photo-style product pictures come from ./flavourArt.js (one unique scene per flavour).
const spec = (id, name, price, category, stock, description, image) => ({
  id, name, price, category, stock, description, image: flavourImage(image)
});

const seedFlavours = [
  spec(1, "Strawberry Bliss", 99, "Fruity", 40, "Sweet strawberry with creamy goodness.",
    { type: "cone2", colour: "#F07C9F", colour2: "#F9B5C8", sauce: "#C8102E", top: "strawberry", props: ["strawberry", "mint", "strawberry"], bg: "#F9C9D6", table: "#E7A3B7", accent: "#E0213B" }),
  spec(2, "Chocolate Heaven", 119, "Chocolate", 32, "Rich and delicious chocolate delight.",
    { type: "sundae", colour: "#5A3326", colour2: "#7B4A3A", layer: "#2A140E", sauce: "#3A1B12", top: "chips", props: ["chunk", "chunk", "bean"], bg: "#E6C9B8", table: "#B58B73", accent: "#7B4A3A" }),
  spec(3, "Vanilla Dream", 89, "Classic", 48, "Classic creamy vanilla ice cream.",
    { type: "bowl", colour: "#FFF1CC", colour2: "#FBE7B0", top: "none", props: ["flower", "pod", "flower"], bg: "#F6E6C4", table: "#D8BE8E", accent: "#F4C542" }),
  spec(4, "Mango Magic", 109, "Fruity", 8, "Refreshing tropical mango flavour.",
    { type: "cup", colour: "#FFB938", cupCol: "#FFFFFF", cupStripe: "#FFD27A", top: "mango", props: ["mango", "mint", "mango"], bg: "#FFD98A", table: "#E0A94A", accent: "#F28C1B" }),
  spec(5, "Cookies & Cream", 129, "Chocolate", 25, "Creamy ice cream with cookie pieces.",
    { type: "sandwich", colour: "#F4EFEA", props: ["cookie", "crumb", "crumb"], bg: "#D6CCC6", table: "#A89790", accent: "#2E1B14" }),
  spec(6, "Butterscotch Crunch", 99, "Classic", 5, "Caramel flavour with crunchy bits.",
    { type: "swirl", colour: "#E8A94A", sauce: "#B8741A", top: "pecan", props: ["pecan", "pecan", "pecan"], bg: "#FFD9A3", table: "#D9A662", accent: "#B8741A" }),

  // ---- more popular flavours ----
  spec(7, "Pistachio Delight", 139, "Classic", 30, "Smooth, nutty pistachio with real nut pieces.",
    { type: "bowl", colour: "#B4D17A", colour2: "#9DBE57", top: "pistachio", props: ["pistachio", "pistachio", "pistachio", "pistachio"], bg: "#D8E8B7", table: "#A9BE7C", accent: "#7CA34E" }),
  spec(8, "Mint Chocolate Chip", 119, "Chocolate", 28, "Cool mint ice cream loaded with chocolate chips.",
    { type: "cone2", colour: "#9ADFC0", colour2: "#B7EBD3", sauce: "#4A2620", top: "chips", props: ["mint", "mint", "chunk"], bg: "#BDEBD8", table: "#86C2A9", accent: "#2E8B57" }),
  spec(9, "Black Currant", 109, "Fruity", 22, "Tangy and sweet black currant, a true favourite.",
    { type: "sundae", colour: "#7A3F96", colour2: "#9B63B5", layer: "#4B1F66", sauce: "#3F1357", top: "berries", props: ["blueberry", "blueberry", "mint"], bg: "#D9C3E6", table: "#A78BBA", accent: "#5B2A78" }),
  spec(10, "Kesar Pista Kulfi", 149, "Classic", 20, "Traditional kulfi with saffron and crunchy pistachios.",
    { type: "kulfi", colour: "#F6C66B", props: ["pistachio", "pistachio", "saffron"], bg: "#FFE3B0", table: "#D9A85A", accent: "#E8481C" }),
  spec(11, "Coffee Mocha", 129, "Chocolate", 26, "Bold coffee blended with rich chocolate.",
    { type: "cup", colour: "#A87C5B", cupCol: "#F8F4EF", cupStripe: "#6B4A3A", sauce: "#3B2217", top: "beans", props: ["bean", "bean", "bean"], bg: "#E3CBB5", table: "#A98568", accent: "#4A2C1E" }),
  spec(12, "Blueberry Cheesecake", 139, "Fruity", 18, "Creamy cheesecake ice cream swirled with blueberries.",
    { type: "jar", colour: "#F3E8DC", colour2: "#FFF9F0", layer: "#3F4FC8", base: "#C79657", top: "berries", props: ["blueberry", "blueberry", "blueberry", "mint"], bg: "#CED4FA", table: "#97A0DA", accent: "#3F4FC8" }),
  spec(13, "Caramel Fudge Swirl", 129, "Classic", 24, "Buttery caramel with ribbons of thick fudge.",
    { type: "bar", colour: "#E6AA5A", coat: "#B8661C", sauce: "#3A1B12", top: "pecan", props: ["pecan", "chunk", "pecan"], bg: "#FFDDB0", table: "#D6A25E", accent: "#B8661C" }),
  spec(14, "Tutti Frutti", 99, "Fruity", 35, "Colourful candied fruit in creamy vanilla.",
    { type: "cone2", colour: "#FFC2D4", colour2: "#FFF3C4", top: "sprinkles", props: ["cherry", "mango", "strawberry"], bg: "#FFD0DE", table: "#E59EB4", accent: "#FF5E93" }),
  spec(15, "Rocky Road", 139, "Chocolate", 16, "Chocolate with marshmallows and crunchy nuts.",
    { type: "bar", colour: "#7B4A3A", coat: "#3A1F17", sauce: "#F4E9E4", top: "marshmallow", props: ["marshmallow", "pecan", "marshmallow"], bg: "#E6D2C8", table: "#B28F7E", accent: "#3A1F17" }),
  spec(16, "Butter Pecan", 129, "Classic", 21, "Buttery ice cream with roasted pecans.",
    { type: "cup", colour: "#F1D39A", cupCol: "#F6E7D0", cupStripe: "#B8741A", sauce: "#B8741A", top: "pecan", props: ["pecan", "pecan", "pecan"], bg: "#FFE7BC", table: "#D9B677", accent: "#A87B3C" })
];

// Demo accounts so you can try both roles immediately.
const seedUsers = [
  { id: 1, name: "Shop Admin", email: "admin@scoopverse.com", password: "admin123", role: "admin", points: 0 },
  { id: 2, name: "Demo Customer", email: "customer@scoopverse.com", password: "customer123", role: "customer", points: 20 },
  { id: 3, name: "Aarav", email: "aarav@scoopverse.com", password: "demo123", role: "customer", points: 90 },
  { id: 4, name: "Diya", email: "diya@scoopverse.com", password: "demo123", role: "customer", points: 60 },
  { id: 5, name: "Kabir", email: "kabir@scoopverse.com", password: "demo123", role: "customer", points: 40 }
];

// Fourteen days of demo sales so charts and the demand forecast have data.
function seedOrders() {
  const orders = [];
  const weights = [1, 2, 3, 4, 5, 6]; // how popular each flavour is
  let id = 1;
  for (let daysAgo = 14; daysAgo >= 1; daysAgo--) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const weekend = [0, 6].includes(date.getDay());
    const count = (weekend ? 5 : 3) + (daysAgo % 3);
    for (let n = 0; n < count; n++) {
      const flavour = seedFlavours[(daysAgo * 7 + n * 3) % 6];
      const weighted = seedFlavours[weights[(daysAgo + n) % 6] - 1] || flavour;
      const pick = n % 2 === 0 ? weighted : flavour;
      const quantity = 1 + ((daysAgo + n) % 3);
      orders.push({
        id: id++,
        userId: 3 + (n % 3),
        status: "Delivered",
        payment: { method: ["upi", "card", "cod"][(daysAgo + n) % 3], status: "paid", reference: null },
        createdAt: date.toISOString(),
        total: pick.price * quantity,
        items: [{ flavourId: pick.id, name: pick.name, price: pick.price, quantity }],
        demo: true
      });
    }
  }
  return orders;
}

function freshDb() {
  return {
    users: seedUsers,
    flavours: seedFlavours,
    recipes: [],
    orders: seedOrders(),
    ratings: [],
    logs: [
      { id: 1, flavourId: 1, quantity: 3, type: "waste", date: new Date().toISOString() },
      { id: 2, flavourId: 4, quantity: 2, type: "waste", date: new Date().toISOString() }
    ],
    session: null,
    nextIds: { user: 6, flavour: seedFlavours.length + 1, recipe: 1, order: 10000, rating: 1, log: 3 }
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* storage unavailable, fall through */
  }
  return freshDb();
}

let db = load();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* ignore quota or privacy-mode errors; data stays in memory */
  }
}

const listeners = new Set();
function emit() {
  persist();
  listeners.forEach((fn) => fn());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetDemoData() {
  db = freshDb();
  emit();
}

/* ---------------- AUTH ---------------- */

const publicUser = (u) => (u ? { id: u.id, name: u.name, email: u.email, role: u.role, points: u.points } : null);

export function getSession() {
  const user = db.users.find((u) => u.id === db.session);
  return publicUser(user);
}

export function registerUser({ name, email, password, role }) {
  const cleanEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists.");
  }
  // NOTE: with the real backend, hash the password with bcrypt on the server.
  const user = { id: db.nextIds.user++, name: name.trim(), email: cleanEmail, password, role: role === "admin" ? "admin" : "customer", points: 0 };
  db.users.push(user);
  db.session = user.id;
  emit();
  return publicUser(user);
}

export function loginUser({ email, password }) {
  const user = db.users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
  if (!user) throw new Error("Incorrect email or password.");
  db.session = user.id;
  emit();
  return publicUser(user);
}

export function logoutUser() {
  db.session = null;
  emit();
}

/* ---------------- FLAVOURS ---------------- */

export function getFlavours() {
  return [...db.flavours];
}

export function saveFlavour(flavour) {
  const price = Number(flavour.price);
  const stock = Number(flavour.stock);
  if (!flavour.name?.trim()) throw new Error("Flavour name is required.");
  if (!(price > 0)) throw new Error("Price must be greater than zero.");
  if (!(stock >= 0)) throw new Error("Stock cannot be negative.");

  const clean = {
    name: flavour.name.trim(),
    price,
    stock,
    category: flavour.category || "Classic",
    image: flavour.image?.trim() || "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
    description: flavour.description?.trim() || "A delicious ScoopVerse flavour."
  };

  if (flavour.id) {
    db.flavours = db.flavours.map((f) => (f.id === flavour.id ? { ...f, ...clean } : f));
  } else {
    db.flavours.push({ id: db.nextIds.flavour++, ...clean });
  }
  emit();
}

export function deleteFlavour(id) {
  db.flavours = db.flavours.filter((f) => f.id !== id);
  emit();
}

/* ---------------- RECIPES ---------------- */

export function getRecipes(userId) {
  return db.recipes.filter((r) => r.userId === userId);
}

export function saveRecipe(userId, recipe) {
  const saved = { id: db.nextIds.recipe++, userId, createdAt: new Date().toISOString(), ...recipe };
  db.recipes.push(saved);
  emit();
  return saved;
}

export function deleteRecipe(id) {
  db.recipes = db.recipes.filter((r) => r.id !== id);
  emit();
}

/* ---------------- ORDERS ---------------- */

export function getOrders(userId) {
  return db.orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getAllOrders() {
  return [...db.orders];
}

/*
  Place an order. Menu items (numeric ids) reduce that flavour's stock and
  log a sale. Custom ScoopLab items use string ids and are not tied to a stock
  record, so they only create an order line.
*/
export function placeOrder(userId, cartItems, payment = { method: "cod" }) {
  if (!["upi", "card", "cod"].includes(payment.method)) throw new Error("Choose a payment method.");
  // check stock first so we never half-apply an order
  const needs = {};
  cartItems.forEach((item) => {
    const ids = item.flavourIds?.length ? item.flavourIds : typeof item.id === "number" ? [item.id] : [];
    ids.forEach((fid) => {
      needs[fid] = (needs[fid] || 0) + item.quantity;
    });
  });
  for (const [fid, qty] of Object.entries(needs)) {
    const flavour = db.flavours.find((f) => f.id === Number(fid));
    if (flavour && flavour.stock < qty) {
      throw new Error(`Only ${flavour.stock} of ${flavour.name} left in stock.`);
    }
  }

  const now = new Date().toISOString();
  Object.entries(needs).forEach(([fid, qty]) => {
    const flavour = db.flavours.find((f) => f.id === Number(fid));
    if (!flavour) return;
    flavour.stock -= qty;
    db.logs.push({ id: db.nextIds.log++, flavourId: flavour.id, quantity: qty, type: "sale", date: now });
  });

  const order = {
    id: db.nextIds.order++,
    userId,
    status: "Preparing",
    createdAt: now,
    payment: {
      method: payment.method,
      status: payment.method === "cod" ? "pending" : "paid",
      reference: payment.method === "cod" ? null : `SV-${Math.random().toString(16).slice(2, 12).toUpperCase()}`
    },
    total: cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    items: cartItems.map((i) => ({
      flavourId: typeof i.id === "number" ? i.id : null,
      name: i.name,
      price: i.price,
      quantity: i.quantity
    }))
  };
  db.orders.push(order);
  emit();
  return order;
}

export function updateOrderStatus(orderId, status) {
  db.orders = db.orders.map((o) => {
    if (o.id !== orderId) return o;
    const payment = o.payment && { ...o.payment };
    if (payment && status === "Cancelled" && payment.status === "paid") payment.status = "refunded";
    if (payment && status === "Delivered" && payment.status === "pending") payment.status = "paid";
    return { ...o, status, payment };
  });
  emit();
}

/* ---------------- INVENTORY ---------------- */

export function getInventoryLogs() {
  return [...db.logs].sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function restockFlavour(flavourId, quantity) {
  const qty = Number(quantity);
  if (!(qty > 0)) throw new Error("Enter a quantity greater than zero.");
  const flavour = db.flavours.find((f) => f.id === flavourId);
  if (!flavour) return;
  flavour.stock += qty;
  db.logs.push({ id: db.nextIds.log++, flavourId, quantity: qty, type: "restock", date: new Date().toISOString() });
  emit();
}

export function recordWaste(flavourId, quantity) {
  const qty = Number(quantity);
  if (!(qty > 0)) throw new Error("Enter a quantity greater than zero.");
  const flavour = db.flavours.find((f) => f.id === flavourId);
  if (!flavour) return;
  if (qty > flavour.stock) throw new Error(`Only ${flavour.stock} in stock.`);
  flavour.stock -= qty;
  db.logs.push({ id: db.nextIds.log++, flavourId, quantity: qty, type: "waste", date: new Date().toISOString() });
  emit();
}

/* ---------------- MYSTERY SCOOP: POINTS, RATINGS, LEADERBOARD ---------------- */

export function addPoints(userId, amount) {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  user.points += amount;
  emit();
}

export function addRating(userId, { flavourName, rating, review }) {
  const entry = {
    id: db.nextIds.rating++,
    userId,
    flavourName,
    rating,
    review: review.trim(),
    createdAt: new Date().toISOString()
  };
  db.ratings.push(entry);
  const user = db.users.find((u) => u.id === userId);
  if (user) user.points += 5; // reward for reviewing
  emit();
  return entry;
}

export function getRatings() {
  return db.ratings
    .map((r) => ({ ...r, userName: db.users.find((u) => u.id === r.userId)?.name || "Guest" }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getLeaderboard() {
  return db.users
    .filter((u) => u.role === "customer")
    .map((u) => ({ id: u.id, name: u.name, points: u.points }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);
}

/* ---------------- ANALYTICS ---------------- */

const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

export function getAnalytics() {
  const orders = db.orders.filter((o) => o.status !== "Cancelled");
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);

  // units sold per flavour name
  const unitsByFlavour = {};
  db.flavours.forEach((f) => (unitsByFlavour[f.name] = 0));
  orders.forEach((o) =>
    o.items.forEach((i) => {
      if (i.flavourId && unitsByFlavour[i.name] !== undefined) {
        unitsByFlavour[i.name] += i.quantity;
      }
    })
  );
  const flavourRanking = Object.entries(unitsByFlavour)
    .map(([name, units]) => ({ name, units }))
    .sort((a, b) => b.units - a.units);

  // last 14 days of revenue and order counts
  const daily = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    const dayOrders = orders.filter((o) => dayKey(o.createdAt) === key);
    daily.push({
      date: key,
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length
    });
  }

  // two weeks, summed
  const weekly = [
    { label: "Last week", revenue: daily.slice(0, 7).reduce((s, d) => s + d.revenue, 0), orders: daily.slice(0, 7).reduce((s, d) => s + d.orders, 0) },
    { label: "This week", revenue: daily.slice(7).reduce((s, d) => s + d.revenue, 0), orders: daily.slice(7).reduce((s, d) => s + d.orders, 0) }
  ];

  // Demand forecast: average units sold per day over the last 7 days,
  // projected across the next 7 days.
  const since = new Date();
  since.setDate(since.getDate() - 7);
  const forecast = db.flavours.map((f) => {
    let units = 0;
    orders.forEach((o) => {
      if (new Date(o.createdAt) >= since) {
        o.items.forEach((i) => {
          if (i.flavourId === f.id) units += i.quantity;
        });
      }
    });
    const perDay = units / 7;
    const next7 = Math.round(perDay * 7);
    return { id: f.id, name: f.name, perDay: Math.round(perDay * 10) / 10, next7, stock: f.stock, shortfall: Math.max(0, next7 - f.stock) };
  });

  return { totalOrders: orders.length, totalRevenue, flavourRanking, daily, weekly, forecast };
}
