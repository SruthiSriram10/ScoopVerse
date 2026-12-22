/*
  Backend mode. Same function names as localStore.js, but the data lives in MySQL
  behind the Express API. Getters stay synchronous (they read a cache so pages
  render instantly); every change is an async call to the server followed by a
  refresh of whatever it touched.
*/
import { request, setToken, getToken } from "./api.js";

// Shown until the server's numbers arrive, so the charts never see missing pieces.
const empty = {
  totalOrders: 0, totalRevenue: 0, flavourRanking: [], daily: [], forecast: [],
  weekly: [{ label: "Last week", revenue: 0, orders: 0 }, { label: "This week", revenue: 0, orders: 0 }]
};

// The signed-in user is remembered so a page refresh doesn't bounce you to the login page
// while the server is still confirming the token.
const USER_KEY = "scoopverse_user";
const readUser = () => {
  try { return getToken() ? JSON.parse(localStorage.getItem(USER_KEY)) : null; } catch { return null; }
};
const saveUser = (user) => {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch { /* storage unavailable */ }
};

const cache = {
  session: readUser(),
  flavours: [], recipes: [], orders: [], allOrders: [], logs: [],
  ratings: [], leaderboard: [], analytics: empty
};

const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const isAdmin = () => cache.session?.role === "admin";
const quiet = (p, fallback) => p.catch(() => fallback);

/* ---------- loading ---------- */
async function loadPublic() {
  const [flavours, ratings, leaderboard] = await Promise.all([
    quiet(request("GET", "/flavours"), cache.flavours),
    quiet(request("GET", "/ratings"), cache.ratings),
    quiet(request("GET", "/leaderboard"), cache.leaderboard)
  ]);
  Object.assign(cache, { flavours, ratings, leaderboard });
}

async function loadPrivate() {
  if (!cache.session) return;
  const jobs = [
    quiet(request("GET", "/orders"), []).then((v) => (cache.orders = v)),
    quiet(request("GET", "/recipes"), []).then((v) => (cache.recipes = v))
  ];
  if (isAdmin()) {
    jobs.push(
      quiet(request("GET", "/orders/all"), []).then((v) => (cache.allOrders = v)),
      quiet(request("GET", "/inventory"), []).then((v) => (cache.logs = v)),
      quiet(request("GET", "/analytics"), empty).then((v) => (cache.analytics = v))
    );
  }
  await Promise.all(jobs);
}

async function loadAll() {
  await Promise.all([loadPublic(), loadPrivate()]);
  emit();
}

function clearPrivate() {
  Object.assign(cache, { session: null, recipes: [], orders: [], allOrders: [], logs: [], analytics: empty });
}

// Runs once when the app starts: restore the session (if the token is still good) and load data.
(async () => {
  if (getToken()) {
    try {
      cache.session = (await request("GET", "/auth/me")).user;
      saveUser(cache.session);
    } catch (err) {
      if (err.status === 401) { setToken(null); saveUser(null); cache.session = null; }
    }
    emit();
  }
  await loadAll();
})();

const refreshUser = async () => {
  if (!cache.session) return;
  try { cache.session = (await request("GET", "/auth/me")).user; saveUser(cache.session); } catch { /* keep old value */ }
};

/* ---------- auth ---------- */
async function startSession({ user, token }) {
  setToken(token);
  saveUser(user);
  cache.session = user;
  await loadAll();
  return user;
}

export const getSession = () => cache.session;
export const registerUser = async ({ name, email, password, role }) =>
  startSession(await request("POST", "/auth/register", { name, email, password, role }));
export const loginUser = async ({ email, password }) =>
  startSession(await request("POST", "/auth/login", { email, password }));
export function logoutUser() {
  setToken(null);
  saveUser(null);
  clearPrivate();
  emit();
}

/* ---------- flavours ---------- */
export const getFlavours = () => cache.flavours;

async function refreshStock() {
  cache.flavours = await request("GET", "/flavours");
  if (isAdmin()) {
    const [logs, analytics] = await Promise.all([request("GET", "/inventory"), request("GET", "/analytics")]);
    Object.assign(cache, { logs, analytics });
  }
  emit();
}

export async function saveFlavour(f) {
  const body = {
    name: f.name, price: f.price, stock: f.stock, category: f.category,
    image: f.image, description: f.description
  };
  await (f.id ? request("PUT", `/flavours/${f.id}`, body) : request("POST", "/flavours", body));
  await refreshStock();
}
export async function deleteFlavour(id) {
  await request("DELETE", `/flavours/${id}`);
  await refreshStock();
}

/* ---------- recipes ---------- */
export const getRecipes = () => cache.recipes;
export async function saveRecipe(_userId, recipe) {
  const saved = await request("POST", "/recipes", recipe);
  cache.recipes = await request("GET", "/recipes");
  emit();
  return saved;
}
export async function deleteRecipe(id) {
  await request("DELETE", `/recipes/${id}`);
  cache.recipes = cache.recipes.filter((r) => r.id !== id);
  emit();
}

/* ---------- orders ---------- */
export const getOrders = () => cache.orders;
export const getAllOrders = () => cache.allOrders;

export async function placeOrder(_userId, cartItems, payment) {
  // Only ids, quantities and the scoop recipe go to the server. It works out the prices itself.
  const items = cartItems.map((i) =>
    typeof i.id === "number"
      ? { flavourId: i.id, quantity: i.quantity }
      : { build: i.build, quantity: i.quantity });
  // only the method is sent, never card numbers or UPI ids
  const order = await request("POST", "/orders", { items, payment: { method: payment?.method } });
  cache.orders = await request("GET", "/orders");
  await refreshStock();
  return order;
}

export async function updateOrderStatus(orderId, status) {
  await request("PATCH", `/orders/${orderId}/status`, { status });
  cache.allOrders = await request("GET", "/orders/all");
  await refreshStock();
}

/* ---------- inventory ---------- */
export const getInventoryLogs = () => cache.logs;
export async function restockFlavour(flavourId, quantity) {
  await request("POST", "/inventory/restock", { flavourId, quantity: Number(quantity) });
  await refreshStock();
}
export async function recordWaste(flavourId, quantity) {
  await request("POST", "/inventory/waste", { flavourId, quantity: Number(quantity) });
  await refreshStock();
}

/* ---------- MysteryScoop ---------- */
export const getRatings = () => cache.ratings;
export const getLeaderboard = () => cache.leaderboard;

async function refreshCommunity() {
  await refreshUser();
  const [ratings, leaderboard] = await Promise.all([request("GET", "/ratings"), request("GET", "/leaderboard")]);
  Object.assign(cache, { ratings, leaderboard });
  emit();
}

export async function answerMystery(name, answer) {
  const result = await request("POST", "/mystery/answer", { name, answer });
  if (result.awarded) await refreshCommunity();
  return result;
}

export async function addRating(_userId, { flavourName, rating, review }) {
  const entry = await request("POST", "/ratings", { flavourName, rating, review });
  await refreshCommunity();
  return entry;
}

/* ---------- analytics ---------- */
export const getAnalytics = () => cache.analytics;

// Only used by the local demo store.
export const addPoints = () => {};
export const resetDemoData = () => {};
