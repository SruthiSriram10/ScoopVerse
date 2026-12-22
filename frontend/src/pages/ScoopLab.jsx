
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ShoppingCart,
  RotateCcw,
  Sparkles,
  CheckCircle,
  IceCream,
  Lightbulb,
  BookmarkPlus,
  AlertCircle
} from "lucide-react";

import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { recommendFor, saveRecipe } from "../services/store.js";
import { Float } from "../components/Motion.jsx";
import ScoopVisual from "../components/ScoopVisual.jsx";
import AssembleToCart from "../components/AssembleToCart.jsx";
import "../styles/ScoopLab.css";

const flavours = [
  { name: "Strawberry", emoji: "🍓", price: 40 },
  { name: "Chocolate", emoji: "🍫", price: 45 },
  { name: "Vanilla", emoji: "🍦", price: 35 },
  { name: "Mango", emoji: "🥭", price: 40 },
  { name: "Blueberry", emoji: "🫐", price: 45 },
  { name: "Butterscotch", emoji: "🍯", price: 40 }
];

const toppings = [
  { name: "Chocolate Chips", emoji: "🍫", price: 15 },
  { name: "Sprinkles", emoji: "🌈", price: 10 },
  { name: "Cherries", emoji: "🍒", price: 15 },
  { name: "Oreo Crumbs", emoji: "🍪", price: 20 },
  { name: "Almonds", emoji: "🥜", price: 15 }
];

const sauces = [
  { name: "Chocolate Sauce", emoji: "🍫", price: 15 },
  { name: "Strawberry Sauce", emoji: "🍓", price: 15 },
  { name: "Caramel Sauce", emoji: "🍯", price: 20 }
];

function ScoopLab() {
  const { addToCart, cartCount } = useCart();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // A recipe opened from "My Recipes" arrives through router state.
  const loaded = location.state?.recipe;

  const [selectedFlavours, setSelectedFlavours] = useState(loaded?.flavours || []);
  const [selectedToppings, setSelectedToppings] = useState(loaded?.toppings || []);
  const [selectedSauces, setSelectedSauces] = useState(loaded?.sauces || []);
  const [container, setContainer] = useState(loaded?.container || "Cup");
  const [addedMessage, setAddedMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [recipeName, setRecipeName] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [flying, setFlying] = useState(null); // product being animated into the cart
  const reduceMotion = useReducedMotion();

  // Selection handler
  const toggleSelection = (
    item,
    selectedItems,
    setSelectedItems,
    limit
  ) => {
    setAddedMessage("");
    setSavedMessage("");
    setNotice("");

    if (selectedItems.includes(item.name)) {
      setSelectedItems(
        selectedItems.filter((name) => name !== item.name)
      );
      return;
    }

    if (selectedItems.length >= limit) {
      setNotice(`You can select a maximum of ${limit} in this step.`);
      return;
    }

    setSelectedItems([...selectedItems, item.name]);
  };

  // Calculate price
  const getSelectedPrice = (items, collection) => {
    return items.reduce((total, name) => {
      const selectedItem = collection.find(
        (product) => product.name === name
      );

      return total + (selectedItem ? selectedItem.price : 0);
    }, 0);
  };

  const flavourPrice = getSelectedPrice(
    selectedFlavours,
    flavours
  );

  const toppingPrice = getSelectedPrice(
    selectedToppings,
    toppings
  );

  const saucePrice = getSelectedPrice(
    selectedSauces,
    sauces
  );

  const containerPrice = container === "Waffle Cone" ? 20 : 10;

  const totalPrice =
    flavourPrice +
    toppingPrice +
    saucePrice +
    containerPrice;

  // Add custom ice cream to shared cart
  const handleAddToCart = () => {
    if (selectedFlavours.length === 0) {
      setNotice("Please select at least one flavour!");
      return;
    }

    const customName = `Custom Scoop - ${selectedFlavours.join(", ")}`;

    const customDescription = [
      `Flavours: ${selectedFlavours.join(", ")}`,
      `Toppings: ${selectedToppings.length ? selectedToppings.join(", ") : "None"}`,
      `Sauces: ${selectedSauces.length ? selectedSauces.join(", ") : "None"}`,
      `Container: ${container}`
    ].join(" | ");

    const customId = [
      "custom",
      selectedFlavours.slice().sort().join("-"),
      selectedToppings.slice().sort().join("-"),
      selectedSauces.slice().sort().join("-"),
      container
    ].join("_");

    const customProduct = {
      id: customId,
      name: customName,
      price: totalPrice,
      category: "Custom Ice Cream",
      image:
        "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
      description: customDescription,
      // the cart draws this as an animated scoop instead of a photo
      build: {
        flavours: selectedFlavours,
        toppings: selectedToppings,
        sauces: selectedSauces,
        container
      }
    };

    setNotice("");

    if (reduceMotion) {
      completeAdd(customProduct);
    } else {
      setFlying(customProduct);
    }
  };

  // runs when the scoop lands in the cart (or the animation is skipped)
  const completeAdd = (product) => {
    addToCart(product);
    setFlying(null);
    setAddedMessage("Your custom ice cream has been added successfully!");
  };

  // Rule-based suggestion for what to add next
  const suggestion =
    selectedFlavours.length > 0
      ? recommendFor(selectedFlavours, selectedToppings, selectedSauces)
      : null;

  const applySuggestion = () => {
    if (!suggestion) return;
    setSelectedFlavours((prev) => [...prev, ...suggestion.flavours].slice(0, 3));
    setSelectedToppings((prev) => [...prev, ...suggestion.toppings].slice(0, 3));
    setSelectedSauces((prev) => [...prev, ...suggestion.sauces].slice(0, 2));
    setAddedMessage("");
    setSavedMessage("");
  };

  // Save the combination as a recipe for the signed-in customer
  const handleSaveRecipe = async () => {
    if (selectedFlavours.length === 0) {
      setNotice("Pick at least one flavour before saving your recipe.");
      return;
    }
    if (!user) {
      navigate("/login", { state: { from: "/scooplab" } });
      return;
    }

    try {
      await saveRecipe(user.id, {
        name: recipeName.trim() || `${selectedFlavours.join(" + ")} Special`,
        flavours: selectedFlavours,
        toppings: selectedToppings,
        sauces: selectedSauces,
        container,
        totalPrice
      });
      setRecipeName("");
      setSavedMessage("Recipe saved! Find it in My Recipes.");
    } catch (err) {
      setNotice(err.message);
    }
  };

  // Reset
  const resetBuilder = () => {
    setSelectedFlavours([]);
    setSelectedToppings([]);
    setSelectedSauces([]);
    setContainer("Cup");
    setAddedMessage("");
    setSavedMessage("");
    setNotice("");
  };

  return (
    <main className="scooplab-page">

      {/* HERO */}
      <section className="scooplab-hero">
        <span>
          <Sparkles size={16} />
          YOUR CREATIVITY, YOUR ICE CREAM
        </span>

        <h1>
          Create Your Own <span>Scoop!</span>
        </h1>

        <p>
          Mix your favourite flavours, toppings and sauces.
        </p>
      </section>

      <section className="scooplab-container">

        <div className="scooplab-layout">

          {/* BUILDER OPTIONS */}
          <div className="scooplab-options">

            {/* FLAVOURS */}
            <section className="builder-section">

              <div className="builder-heading">
                <span className="step-number">01</span>

                <div>
                  <h2>Choose Your Flavours</h2>
                  <p>Select up to 3 flavours</p>
                </div>
              </div>

              <div className="builder-grid">
                {flavours.map((item) => (
                  <motion.button
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    key={item.name}
                    className={`builder-option ${
                      selectedFlavours.includes(item.name)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      toggleSelection(
                        item,
                        selectedFlavours,
                        setSelectedFlavours,
                        3
                      )
                    }
                  >
                    <span className="option-emoji">
                      {item.emoji}
                    </span>

                    <strong>{item.name}</strong>
                    <span>₹{item.price}</span>

                    {selectedFlavours.includes(item.name) && (
                      <CheckCircle
                        className="selected-check"
                        size={18}
                      />
                    )}
                  </motion.button>
                ))}
              </div>

            </section>

            {/* TOPPINGS */}
            <section className="builder-section">

              <div className="builder-heading">
                <span className="step-number">02</span>

                <div>
                  <h2>Add Your Toppings</h2>
                  <p>Select up to 3 toppings</p>
                </div>
              </div>

              <div className="builder-grid">
                {toppings.map((item) => (
                  <motion.button
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    key={item.name}
                    className={`builder-option ${
                      selectedToppings.includes(item.name)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      toggleSelection(
                        item,
                        selectedToppings,
                        setSelectedToppings,
                        3
                      )
                    }
                  >
                    <span className="option-emoji">
                      {item.emoji}
                    </span>

                    <strong>{item.name}</strong>
                    <span>₹{item.price}</span>

                    {selectedToppings.includes(item.name) && (
                      <CheckCircle
                        className="selected-check"
                        size={18}
                      />
                    )}
                  </motion.button>
                ))}
              </div>

            </section>

            {/* SAUCES */}
            <section className="builder-section">

              <div className="builder-heading">
                <span className="step-number">03</span>

                <div>
                  <h2>Choose Your Sauces</h2>
                  <p>Select up to 2 sauces</p>
                </div>
              </div>

              <div className="builder-grid">
                {sauces.map((item) => (
                  <motion.button
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    key={item.name}
                    className={`builder-option ${
                      selectedSauces.includes(item.name)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      toggleSelection(
                        item,
                        selectedSauces,
                        setSelectedSauces,
                        2
                      )
                    }
                  >
                    <span className="option-emoji">
                      {item.emoji}
                    </span>

                    <strong>{item.name}</strong>
                    <span>₹{item.price}</span>

                    {selectedSauces.includes(item.name) && (
                      <CheckCircle
                        className="selected-check"
                        size={18}
                      />
                    )}
                  </motion.button>
                ))}
              </div>

            </section>

            {/* CONTAINER */}
            <section className="builder-section">

              <div className="builder-heading">
                <span className="step-number">04</span>

                <div>
                  <h2>Choose Your Container</h2>
                  <p>Pick your favourite serving style</p>
                </div>
              </div>

              <div className="container-options">
                {["Cup", "Waffle Cone"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`container-option ${
                      container === item ? "selected" : ""
                    }`}
                    onClick={() => {
                      setContainer(item);
                      setAddedMessage("");
                    }}
                  >
                    <span>
                      {item === "Cup" ? "🥤" : "🍦"}
                    </span>

                    <strong>{item}</strong>

                    <small>
                      ₹{item === "Cup" ? 10 : 20}
                    </small>

                    {container === item && (
                      <CheckCircle size={18} />
                    )}
                  </button>
                ))}
              </div>

            </section>

          </div>

          {/* PREVIEW */}
          <aside className="scooplab-preview">

            <div className="preview-top">
              <Sparkles size={20} />
              <h2>Your Creation</h2>
            </div>

            {/* ANIMATED ICE CREAM GIF */}
            <div className="scooplab-animation">

              <img
                src="/images/scoopverse-ice-cream-creation.gif"
                alt="Animated ice cream scoop creation"
              />

              <h3>Watch the Magic Happen! ✨</h3>

              <p>
                Mix, match and create your dream ice cream!
              </p>

            </div>

            {/* LIVE SELECTION PREVIEW */}
            <div className="icecream-preview">

              <div className="scoop-stack">
                {selectedFlavours.length === 0 ? (
                  <Float amount={8}><span className="preview-scoop">🍨</span></Float>
                ) : (
                  <ScoopVisual
                    build={{
                      flavours: selectedFlavours,
                      toppings: selectedToppings,
                      sauces: selectedSauces,
                      container
                    }}
                    size="lg"
                  />
                )}
              </div>

              <h3>
                {selectedFlavours.length > 0
                  ? selectedFlavours.join(" + ")
                  : "Your Dream Scoop"}
              </h3>

              <p>
                {container === "Cup"
                  ? "🥤 Cup"
                  : "🍦 Waffle Cone"}
              </p>

              {selectedToppings.length > 0 && (
                <p>
                  Toppings: {selectedToppings.join(", ")}
                </p>
              )}

              {selectedSauces.length > 0 && (
                <p>
                  Sauces: {selectedSauces.join(", ")}
                </p>
              )}

            </div>

            {/* ORDER SUMMARY */}
            <div className="preview-summary">

              <h3>Order Summary</h3>

              <div className="preview-row">
                <span>Flavours</span>
                <strong>₹{flavourPrice}</strong>
              </div>

              <div className="preview-row">
                <span>Toppings</span>
                <strong>₹{toppingPrice}</strong>
              </div>

              <div className="preview-row">
                <span>Sauces</span>
                <strong>₹{saucePrice}</strong>
              </div>

              <div className="preview-row">
                <span>{container}</span>
                <strong>₹{containerPrice}</strong>
              </div>

              <div className="preview-divider"></div>

              <div className="preview-total">
                <span>Total Price</span>
                <strong>₹{totalPrice}</strong>
              </div>

            </div>

            <AnimatePresence>
              {notice && (
                <motion.p
                  className="scooplab-notice"
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <AlertCircle size={16} /> {notice}
                </motion.p>
              )}
            </AnimatePresence>

            {/* RECOMMENDATION */}
            <AnimatePresence>
              {suggestion && (
                <motion.div
                  className="recommendation"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <h3><Lightbulb size={17} /> Scoop suggestion</h3>
                  <p>
                    {suggestion.base} goes well with{" "}
                    {[...suggestion.flavours, ...suggestion.toppings, ...suggestion.sauces].join(", ")}.
                  </p>
                  <button type="button" onClick={applySuggestion}>Add suggestions</button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ADD TO CART */}
            <button
              type="button"
              className="custom-add-btn"
              onClick={handleAddToCart}
              disabled={!!flying}
            >
              <ShoppingCart size={19} />
              Add Custom Scoop to Cart
            </button>

            {addedMessage && (
              <p className="scooplab-success">
                <CheckCircle size={17} />
                {addedMessage}
              </p>
            )}

            {/* SAVE RECIPE */}
            <div className="save-recipe">
              <input
                type="text"
                value={recipeName}
                onChange={(e) => setRecipeName(e.target.value)}
                placeholder="Name your recipe (optional)"
                aria-label="Recipe name"
                maxLength={40}
              />
              <button type="button" onClick={handleSaveRecipe}>
                <BookmarkPlus size={17} /> Save Recipe
              </button>
            </div>

            {savedMessage && (
              <p className="scooplab-success">
                <CheckCircle size={17} />
                {savedMessage} <Link to="/my-recipes">View</Link>
              </p>
            )}

            {/* RESET */}
            <button
              type="button"
              className="reset-builder-btn"
              onClick={resetBuilder}
            >
              <RotateCcw size={16} />
              Reset My Creation
            </button>

            <Link
              to="/cart"
              className="view-cart-link"
            >
              View Cart ({cartCount})
            </Link>

          </aside>

        </div>

        <div className="scooplab-note">
          <IceCream size={19} />
          <span>
            Every scoop is made with love, just for you!
          </span>
        </div>

      </section>


      <AnimatePresence>
        {flying && (
          <AssembleToCart
            key="assemble"
            build={flying.build}
            onDone={() => completeAdd(flying)}
          />
        )}
      </AnimatePresence>

    </main>
  );
}

export default ScoopLab;
