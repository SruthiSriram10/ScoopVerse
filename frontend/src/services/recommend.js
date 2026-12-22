// Rule-based ScoopLab suggestions. Pure function, shared by the local and API stores.

const pairings = {
  Strawberry: { toppings: ["Chocolate Chips", "Sprinkles"], sauces: ["Chocolate Sauce"], with: ["Vanilla"] },
  Chocolate: { toppings: ["Almonds", "Oreo Crumbs"], sauces: ["Caramel Sauce"], with: ["Vanilla", "Butterscotch"] },
  Vanilla: { toppings: ["Cherries", "Sprinkles"], sauces: ["Strawberry Sauce", "Chocolate Sauce"], with: ["Strawberry", "Chocolate"] },
  Mango: { toppings: ["Almonds", "Sprinkles"], sauces: ["Strawberry Sauce"], with: ["Vanilla"] },
  Blueberry: { toppings: ["Cherries", "Almonds"], sauces: ["Strawberry Sauce"], with: ["Vanilla"] },
  Butterscotch: { toppings: ["Almonds", "Chocolate Chips"], sauces: ["Caramel Sauce"], with: ["Chocolate", "Vanilla"] }
};

/*
  Rules: take the pairing table for the first chosen flavour and suggest a
  matching second flavour, toppings and sauce. Skip anything already picked.
*/
export function recommendFor(selectedFlavours, selectedToppings, selectedSauces) {
  const base = selectedFlavours[0];
  const rule = pairings[base];
  if (!rule) return null;
  const notPicked = (list, picked) => list.filter((x) => !picked.includes(x));
  const flavours = selectedFlavours.length < 2 ? notPicked(rule.with, selectedFlavours).slice(0, 1) : [];
  const toppings = notPicked(rule.toppings, selectedToppings).slice(0, 2);
  const sauces = notPicked(rule.sauces, selectedSauces).slice(0, 1);
  if (!flavours.length && !toppings.length && !sauces.length) return null;
  return { base, flavours, toppings, sauces };
}
