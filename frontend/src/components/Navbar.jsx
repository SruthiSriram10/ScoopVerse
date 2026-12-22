import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, Menu, X, LogOut, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <motion.span
          className="brand-icon"
          animate={{ rotate: [0, -12, 12, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 3 }}
        >
          🍦
        </motion.span>
        <span>Scoop<span className="brand-highlight">Verse</span></span>
      </Link>

      <button
        className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav className={menuOpen ? "nav-links open" : "nav-links"}>
        <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
        <NavLink to="/menu" onClick={closeMenu}>Our Flavours</NavLink>
        <NavLink to="/scooplab" onClick={closeMenu}>ScoopLab</NavLink>
        <NavLink to="/mysteryscoop" onClick={closeMenu}>MysteryScoop</NavLink>
        <NavLink to="/discover" onClick={closeMenu}>Discover</NavLink>
        {user && user.role === "customer" && (
          <>
            <NavLink to="/my-recipes" onClick={closeMenu}>My Recipes</NavLink>
            <NavLink to="/my-orders" onClick={closeMenu}>My Orders</NavLink>
          </>
        )}
        {user?.role === "admin" && (
          <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>
        )}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="login-link nav-user"><User size={16} /> {user.name.split(" ")[0]}</span>
            <button type="button" className="logout-btn" onClick={handleLogout} aria-label="Log out">
              <LogOut size={17} />
            </button>
          </>
        ) : (
          <Link to="/login" className="login-link" onClick={closeMenu}>Login</Link>
        )}

        <Link to="/cart" className="cart-button" aria-label={`Cart, ${cartCount} items`}>
          <motion.span
            key={`bag-${cartCount}`}
            className="cart-bag"
            animate={{ rotate: [0, -18, 18, -8, 0], scale: [1, 1.35, 1] }}
            transition={{ duration: 0.55, delay: 0.05 }}
          >
            <ShoppingBag size={19} />
          </motion.span>
          <span>Cart</span>
          <AnimatePresence mode="popLayout">
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                className="cart-badge"
                initial={{ scale: 0.4, y: -6 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
