import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useEffect } from "react";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { PageTransition } from "./components/Motion.jsx";

import Home from "./pages/Home.jsx";
import Menu from "./pages/Menu.jsx";
import ScoopLab from "./pages/ScoopLab.jsx";
import MysteryScoop from "./pages/MysteryScoop.jsx";
import Discover from "./pages/Discover.jsx";
import Cart from "./pages/Cart.jsx";
import Payment from "./pages/Payment.jsx";
import Login from "./pages/Login.jsx";
import MyRecipes from "./pages/MyRecipes.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import Inventory from "./pages/Inventory.jsx";
import Analytics from "./pages/Analytics.jsx";

function App() {
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  // Start every page at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const page = (element) => <PageTransition>{element}</PageTransition>;

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <Navbar />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={page(<Home />)} />
          <Route path="/menu" element={page(<Menu />)} />
          <Route path="/scooplab" element={page(<ScoopLab />)} />
          <Route path="/mysteryscoop" element={page(<MysteryScoop />)} />
          <Route path="/discover" element={page(<Discover />)} />
          <Route path="/cart" element={page(<Cart />)} />
          <Route path="/payment" element={page(<ProtectedRoute><Payment /></ProtectedRoute>)} />
          <Route path="/login" element={page(<Login />)} />
          <Route path="/my-recipes" element={page(<ProtectedRoute><MyRecipes /></ProtectedRoute>)} />
          <Route path="/my-orders" element={page(<ProtectedRoute><MyOrders /></ProtectedRoute>)} />
          <Route path="/admin" element={page(<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>)} />
          <Route path="/admin/inventory" element={page(<ProtectedRoute role="admin"><Inventory /></ProtectedRoute>)} />
          <Route path="/admin/analytics" element={page(<ProtectedRoute role="admin"><Analytics /></ProtectedRoute>)} />
          <Route path="*" element={page(
            <main className="coming-soon">
              <h1>Page not found 🍦</h1>
              <p>This scoop has melted away.</p>
            </main>
          )} />
        </Routes>
      </AnimatePresence>

      <Footer />
    </>
  );
}

export default App;
