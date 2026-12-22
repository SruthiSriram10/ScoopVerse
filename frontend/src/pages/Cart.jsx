
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ShoppingCart,
  CreditCard
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import ScoopVisual from "../components/ScoopVisual.jsx";
import "../styles/Cart.css";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    cartCount
  } = useCart();

  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate("/login", { state: { from: "/payment" } });
      return;
    }
    navigate("/payment");
  };

  return (
    <main className="cart-page">

      {/* Cart Header */}
      <section className="cart-hero">
        <span>🍦 SCOOPVERSE SHOPPING</span>
        <h1>Your Shopping <span>Cart</span></h1>
        <p>Your favourite scoops are waiting for you!</p>
      </section>

      <section className="cart-container">

        <div className="cart-title">
          <div>
            <h2>Shopping Cart</h2>
            <p>{cartCount} items in your cart</p>
          </div>

          {cartItems.length > 0 && (
            <button
              className="clear-cart-btn"
              onClick={clearCart}
            >
              <Trash2 size={16} />
              Clear Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (

          /* Empty Cart */
          <div className="empty-cart">

            <div className="empty-cart-icon">
              <ShoppingBag size={55} />
            </div>

            <h2>Your cart is empty!</h2>

            <p>
              Looks like you haven't added any delicious scoops yet.
            </p>

            <Link to="/menu" className="continue-shopping-btn">
              Explore Flavours
              <ArrowLeft size={18} />
            </Link>

          </div>

        ) : (

          <div className="cart-layout">

            {/* Cart Products */}
            <div className="cart-products">

              <AnimatePresence initial={false}>
              {cartItems.map((item) => (

                <motion.article
                  className="cart-item"
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 60, height: 0 }}
                  transition={{ duration: 0.3 }}
                >

                  {item.build ? (
                    <div className="cart-item-image cart-item-scoop" role="img" aria-label={item.name}>
                      <ScoopVisual build={item.build} size="sm" animate={false} />
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-item-image"
                    />
                  )}

                  <div className="cart-item-details">

                    <span className="cart-item-category">
                      {item.category || "Custom Scoop"}
                    </span>

                    <h3>{item.name}</h3>

                    <p>{item.description || "A delicious ScoopVerse creation."}</p>

                    <strong className="cart-item-price">
                      ₹{item.price}
                    </strong>

                    <div className="cart-item-actions">

                      <div className="quantity-control">

                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <Plus size={15} />
                        </button>

                      </div>

                      <button
                        className="remove-item-btn"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>

                    </div>

                  </div>

                  <div className="cart-item-subtotal">
                    ₹{item.price * item.quantity}
                  </div>

                </motion.article>

              ))}
              </AnimatePresence>

              <Link to="/menu" className="back-to-menu">
                <ArrowLeft size={17} />
                Continue Shopping
              </Link>

            </div>

            {/* Order Summary */}
            <aside className="cart-summary">

              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Total Items</span>
                <strong>{cartCount}</strong>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{cartTotal}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery</span>
                <strong className="free-delivery">FREE</strong>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Total Amount</span>
                <strong>₹{cartTotal}</strong>
              </div>

              <button
                className="checkout-btn"
                onClick={handleCheckout}
              >
                <CreditCard size={19} />
                Proceed to Payment
              </button>

              {!user && (
                <p className="checkout-message">Please log in to continue to payment.</p>
              )}

              <p className="secure-checkout">
                <ShoppingCart size={15} />
                Fresh scoops, happy moments!
              </p>

            </aside>

          </div>

        )}

      </section>

    </main>
  );
}

export default Cart;
