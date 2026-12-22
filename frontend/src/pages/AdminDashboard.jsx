import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, IndianRupee, ShoppingBag, IceCream, AlertTriangle } from "lucide-react";
import AdminTabs from "../components/AdminTabs.jsx";
import {
  getFlavours,
  saveFlavour,
  deleteFlavour,
  getAllOrders,
  updateOrderStatus,
  getAnalytics,
  LOW_STOCK_LIMIT
} from "../services/store.js";
import { useStore } from "../hooks.js";
import "../styles/Admin.css";

const emptyForm = { name: "", price: "", stock: "", category: "Classic", image: "", description: "" };
const statuses = ["Preparing", "Ready", "Delivered", "Cancelled"];

function AdminDashboard() {
  const flavours = useStore(getFlavours);
  const analytics = useStore(getAnalytics);
  const orders = useStore(() =>
    getAllOrders()
      .filter((o) => !o.demo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8)
  );

  const [form, setForm] = useState(null); // null = closed, object = open
  const [error, setError] = useState("");

  const lowStock = flavours.filter((f) => f.stock <= LOW_STOCK_LIMIT);

  const openForm = (flavour) => {
    setError("");
    setForm(flavour ? { ...flavour } : { ...emptyForm });
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await saveFlavour(form);
      setForm(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (flavour) => {
    if (window.confirm(`Delete "${flavour.name}"? This cannot be undone.`)) {
      try {
        await deleteFlavour(flavour.id);
      } catch (err) {
        window.alert(err.message);
      }
    }
  };

  const stats = [
    { label: "Total Orders", value: analytics.totalOrders, icon: ShoppingBag },
    { label: "Revenue", value: `₹${analytics.totalRevenue.toLocaleString("en-IN")}`, icon: IndianRupee },
    { label: "Flavours", value: flavours.length, icon: IceCream },
    { label: "Low Stock", value: lowStock.length, icon: AlertTriangle, warn: lowStock.length > 0 }
  ];

  return (
    <main className="admin-page">
      <section className="admin-header">
        <h1>Admin <em>Dashboard</em></h1>
        <p>Manage flavours, watch the shop and keep the freezers full.</p>
        <AdminTabs />
      </section>

      <section className="admin-container">
        <div className="stat-grid">
          {stats.map(({ label, value, icon: Icon, warn }, i) => (
            <motion.div
              key={label}
              className={`stat-card ${warn ? "warn" : ""}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Icon size={22} />
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Flavours</h2>
            <button type="button" className="admin-btn" onClick={() => openForm(null)}>
              <Plus size={16} /> Add Flavour
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Flavour</th><th>Category</th><th>Price</th><th>Stock</th><th aria-label="Actions" /></tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {flavours.map((f) => (
                    <motion.tr key={f.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <td><img src={f.image} alt="" className="thumb" /> {f.name}</td>
                      <td>{f.category}</td>
                      <td>₹{f.price}</td>
                      <td>
                        <span className={`pill ${f.stock === 0 ? "out" : f.stock <= LOW_STOCK_LIMIT ? "low" : "ok"}`}>{f.stock}</span>
                      </td>
                      <td className="row-actions">
                        <button type="button" aria-label={`Edit ${f.name}`} onClick={() => openForm(f)}><Pencil size={16} /></button>
                        <button type="button" aria-label={`Delete ${f.name}`} className="danger" onClick={() => remove(f)}><Trash2 size={16} /></button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Recent Orders</h2></div>
          {orders.length === 0 ? (
            <p className="muted">No customer orders yet. Orders placed from the cart will appear here.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</td>
                      <td>₹{o.total}</td>
                      <td>
                        {o.payment && (
                          <span className={`pay-badge ${o.payment.status}`}>
                            {o.payment.status === "paid" ? `Paid · ${o.payment.method.toUpperCase()}` : o.payment.status === "refunded" ? "Refunded" : "Cash due"}
                          </span>
                        )}
                      </td>
                      <td>
                        <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value).catch((err) => window.alert(err.message))} aria-label={`Status of order ${o.id}`}>
                          {statuses.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {form && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setForm(null)}>
            <motion.form
              className="modal"
              onSubmit={submit}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 40, opacity: 0 }}
            >
              <button type="button" className="modal-close" aria-label="Close" onClick={() => setForm(null)}><X size={18} /></button>
              <h2>{form.id ? "Edit Flavour" : "Add Flavour"}</h2>

              <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
              <div className="two-col">
                <label>Price (₹)<input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
                <label>Stock<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></label>
              </div>
              <label>Category
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option>Fruity</option><option>Chocolate</option><option>Classic</option>
                </select>
              </label>
              <label>Image URL (optional)<input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></label>
              <label>Description<textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>

              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="admin-btn full">Save Flavour</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default AdminDashboard;
