
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Search, ShoppingCart } from "lucide-react";

import { Link } from "react-router-dom";
import "../styles/Menu.css";
import { useCart } from "../context/CartContext.jsx";
import { getFlavours } from "../services/store.js";
import MenuCard from "../components/MenuCard.jsx";
import FlyToCart from "../components/FlyToCart.jsx";
import { useStore } from "../hooks.js";

function Menu() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const { addToCart, cartCount } = useCart();
  const flavours = useStore(getFlavours);
  const [justAdded, setJustAdded] = useState(null);
  const [flyers, setFlyers] = useState([]);
  const reduceMotion = useReducedMotion();

  const categories = [
    "All",
    "Fruity",
    "Chocolate",
    "Classic"
  ];

  const filteredFlavours = flavours.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  const markAdded = (item) => {
    setJustAdded(item.id);
    setTimeout(() => setJustAdded((current) => (current === item.id ? null : current)), 1200);
  };

  // The product picture flies to the cart; the item is added when it lands.
  const handleAddToCart = (item, imageEl) => {
    const cart = document.querySelector(".cart-button");
    if (reduceMotion || !imageEl || !cart) {
      addToCart(item);
      markAdded(item);
      return;
    }
    const from = imageEl.getBoundingClientRect();
    const to = cart.getBoundingClientRect();
    setFlyers((list) => [
      ...list,
      {
        id: `${item.id}-${Date.now()}-${Math.random()}`,
        item,
        src: item.image,
        from: { left: from.left, top: from.top, width: from.width, height: from.height },
        dx: to.left + to.width / 2 - (from.left + from.width / 2),
        dy: to.top + to.height / 2 - (from.top + from.height / 2)
      }
    ]);
  };

  const handleLanded = (flyer) => {
    setFlyers((list) => list.filter((f) => f.id !== flyer.id));
    addToCart(flyer.item);
    markAdded(flyer.item);
  };

  return (
    <main className="menu-page">

      <section className="menu-hero">
        <span>🍦 SCOOPVERSE COLLECTION</span>

        <h1>
          Find Your Perfect <span>Scoop!</span>
        </h1>

        <p>
          Explore our delicious collection of happiness.
        </p>
      </section>

      <section className="menu-container">

        {/* Search and Cart Toolbar */}
        <div className="menu-toolbar">

          <div className="menu-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search your favourite flavour..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Link to="/cart" className="cart-count">
            <ShoppingCart size={20} />
            Cart ({cartCount})
          </Link>

        </div>

        {/* Category Filters */}
        <div className="category-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Products Heading */}
        <div className="menu-heading">
          <div>
            <h2>Our Delicious Flavours</h2>
            <p>Made with love, served with happiness.</p>
          </div>

          <span>
            {filteredFlavours.length} Products
          </span>
        </div>

        {/* Product Grid */}
        <motion.div className="menu-grid" layout>
          {filteredFlavours.length > 0 ? (
            <AnimatePresence mode="popLayout">
            {filteredFlavours.map((item, index) => (
              <MenuCard
                key={item.id}
                item={item}
                index={index}
                justAdded={justAdded === item.id}
                onAdd={handleAddToCart}
              />
            ))}
            </AnimatePresence>
          ) : (
            <div className="no-products">
              <img src="/images/dailyfina-dessert-25850_512.gif" alt="" className="no-products-gif" />
              <h3>No flavours found! 🍨</h3>
              <p>Try another search or category.</p>
            </div>
          )}
        </motion.div>

      </section>

      <FlyToCart flyers={flyers} onLand={handleLanded} />
    </main>
  );
}

export default Menu;
