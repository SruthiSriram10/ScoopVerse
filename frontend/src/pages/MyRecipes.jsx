import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Pencil, ShoppingCart, FlaskConical } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getRecipes, deleteRecipe } from "../services/store.js";
import { useStore } from "../hooks.js";
import ScoopVisual from "../components/ScoopVisual.jsx";
import "../styles/Account.css";

function MyRecipes() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const recipes = useStore(() => getRecipes(user.id));

  const orderRecipe = (recipe) => {
    addToCart({
      id: `recipe_${recipe.id}`,
      name: `Custom Scoop - ${recipe.flavours.join(", ")}`,
      price: recipe.totalPrice,
      category: "Custom Ice Cream",
      image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
      build: {
        flavours: recipe.flavours,
        toppings: recipe.toppings,
        sauces: recipe.sauces,
        container: recipe.container
      },
      description: [
        `Flavours: ${recipe.flavours.join(", ")}`,
        `Toppings: ${recipe.toppings.length ? recipe.toppings.join(", ") : "None"}`,
        `Sauces: ${recipe.sauces.length ? recipe.sauces.join(", ") : "None"}`,
        `Container: ${recipe.container}`
      ].join(" | ")
    });
    navigate("/cart");
  };

  return (
    <main className="account-page">
      <section className="account-hero">
        <span>🧪 YOUR SCOOP LIBRARY</span>
        <h1>My <em>Recipes</em></h1>
        <p>Your saved ScoopLab creations, ready to order again.</p>
      </section>

      <section className="account-container">
        {recipes.length === 0 ? (
          <div className="account-empty">
            <img src="/images/dailyfina-dessert-25850_512.gif" alt="" />
            <h2>No saved recipes yet</h2>
            <p>Build a combination in ScoopLab and press "Save Recipe".</p>
            <Link to="/scooplab" className="account-btn"><FlaskConical size={17} /> Open ScoopLab</Link>
          </div>
        ) : (
          <div className="recipe-grid">
            <AnimatePresence>
              {recipes.map((recipe, i) => (
                <motion.article
                  key={recipe.id}
                  className="recipe-card"
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="recipe-visual"><ScoopVisual build={recipe} size="md" animate={false} /></div>
                  <h3>{recipe.name}</h3>
                  <dl>
                    <dt>Flavours</dt><dd>{recipe.flavours.join(", ")}</dd>
                    <dt>Toppings</dt><dd>{recipe.toppings.length ? recipe.toppings.join(", ") : "None"}</dd>
                    <dt>Sauces</dt><dd>{recipe.sauces.length ? recipe.sauces.join(", ") : "None"}</dd>
                    <dt>Served in</dt><dd>{recipe.container}</dd>
                  </dl>
                  <strong className="recipe-price">₹{recipe.totalPrice}</strong>

                  <div className="recipe-actions">
                    <button type="button" onClick={() => orderRecipe(recipe)}>
                      <ShoppingCart size={15} /> Order
                    </button>
                    <button type="button" onClick={() => navigate("/scooplab", { state: { recipe } })}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button type="button" className="danger" aria-label={`Delete ${recipe.name}`} onClick={() => deleteRecipe(recipe.id).catch((err) => window.alert(err.message))}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </main>
  );
}

export default MyRecipes;
