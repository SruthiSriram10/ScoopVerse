/*
  The one file the UI imports its data from.

  - No VITE_API_URL set  -> demo mode: everything lives in localStorage (localStore.js).
  - VITE_API_URL set     -> backend mode: Express + MySQL (remoteStore.js).

  Both modes export the same names. Functions that change data are async in both,
  so pages `await` them and catch errors the same way.
*/
import { API_URL } from "./api.js";

export const LOW_STOCK_LIMIT = 10;
export const USE_API = Boolean(API_URL);
export { recommendFor } from "./recommend.js";

const impl = USE_API ? await import("./remoteStore.js") : await import("./localStore.js");

export const subscribe = impl.subscribe;
export const getSession = impl.getSession;
export const registerUser = async (details) => impl.registerUser(details);
export const loginUser = async (credentials) => impl.loginUser(credentials);
export const logoutUser = impl.logoutUser;

export const getFlavours = impl.getFlavours;
export const saveFlavour = async (f) => impl.saveFlavour(f);
export const deleteFlavour = async (id) => impl.deleteFlavour(id);

export const getRecipes = impl.getRecipes;
export const saveRecipe = async (userId, recipe) => impl.saveRecipe(userId, recipe);
export const deleteRecipe = async (id) => impl.deleteRecipe(id);

export const getOrders = impl.getOrders;
export const getAllOrders = impl.getAllOrders;
export const placeOrder = async (userId, items, payment) => impl.placeOrder(userId, items, payment);
export const updateOrderStatus = async (id, status) => impl.updateOrderStatus(id, status);

export const getInventoryLogs = impl.getInventoryLogs;
export const restockFlavour = async (id, qty) => impl.restockFlavour(id, qty);
export const recordWaste = async (id, qty) => impl.recordWaste(id, qty);

export const getRatings = impl.getRatings;
export const getLeaderboard = impl.getLeaderboard;
export const addRating = async (userId, rating) => impl.addRating(userId, rating);
export const getAnalytics = impl.getAnalytics;

// MysteryScoop: the server checks the answer and awards the points.
export const answerMystery = async (userId, name, answer) =>
  USE_API ? impl.answerMystery(name, answer) : localAnswer(userId, name, answer);

async function localAnswer(userId, name, answer) {
  const correct = name === answer;
  if (correct && userId) impl.addPoints(userId, 10);
  return { correct, awarded: correct && userId ? 10 : 0 };
}

export const resetDemoData = impl.resetDemoData;
