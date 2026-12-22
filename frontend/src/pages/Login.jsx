import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, UserPlus, Mail, Lock, User, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { Float } from "../components/Motion.jsx";
import { USE_API } from "../services/store.js";
import "../styles/Auth.css";

function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [error, setError] = useState("");

  const update = (field) => (e) => {
    setError("");
    setForm({ ...form, [field]: e.target.value });
  };

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === "register" && form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      const user =
        mode === "login"
          ? await login({ email: form.email, password: form.password })
          : await register(form);
      const dest = location.state?.from || (user?.role === "admin" ? "/admin" : "/menu");
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  const fillDemo = (email, password) => {
    setMode("login");
    setError("");
    setForm({ ...form, email, password });
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-art">
          <Float amount={14}><span className="auth-art-emoji">🍨</span></Float>
          <h2>Welcome to the <span>Verse</span></h2>
          <p>Create your own scoops, save your recipes, play MysteryScoop and climb the leaderboard.</p>
          <img src="/images/dailyfina-dessert-25850_512.gif" alt="Animated ice cream dessert" />
        </div>

        <div className="auth-form-wrap">
          <div className="auth-switch" role="tablist">
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>
              <LogIn size={16} /> Login
            </button>
            <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => switchMode("register")}>
              <UserPlus size={16} /> Register
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.label
                  key="name"
                  className="auth-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <span>Name</span>
                  <div><User size={17} /><input type="text" value={form.name} onChange={update("name")} placeholder="Your name" autoComplete="name" /></div>
                </motion.label>
              )}
            </AnimatePresence>

            <label className="auth-field">
              <span>Email</span>
              <div><Mail size={17} /><input type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" autoComplete="email" /></div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div><Lock size={17} /><input type="password" value={form.password} onChange={update("password")} placeholder="At least 6 characters" autoComplete={mode === "login" ? "current-password" : "new-password"} /></div>
            </label>

            {mode === "register" && !USE_API && (
              <label className="auth-field">
                <span>Account type</span>
                <select value={form.role} onChange={update("role")}>
                  <option value="customer">Customer</option>
                  <option value="admin">Shop admin</option>
                </select>
              </label>
            )}

            <AnimatePresence>
              {error && (
                <motion.p
                  className="auth-error"
                  role="alert"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
                  exit={{ opacity: 0 }}
                >
                  <AlertCircle size={16} /> {error}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button whileTap={{ scale: 0.97 }} type="submit" className="auth-submit">
              {mode === "login" ? "Login" : "Create Account"}
            </motion.button>
          </form>

          <div className="auth-demo">
            <p>Try a demo account:</p>
            <button type="button" onClick={() => fillDemo("customer@scoopverse.com", "customer123")}>Customer</button>
            <button type="button" onClick={() => fillDemo("admin@scoopverse.com", "admin123")}>Admin</button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Login;
