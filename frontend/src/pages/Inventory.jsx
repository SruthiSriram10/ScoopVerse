import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, PackagePlus, Trash2, Flame, Snail } from "lucide-react";
import AdminTabs from "../components/AdminTabs.jsx";
import {
  getFlavours,
  getInventoryLogs,
  getAnalytics,
  restockFlavour,
  recordWaste,
  LOW_STOCK_LIMIT
} from "../services/store.js";
import { useStore } from "../hooks.js";
import "../styles/Admin.css";

const today = () => new Date().toISOString().slice(0, 10);

function Inventory() {
  const flavours = useStore(getFlavours);
  const logs = useStore(getInventoryLogs);
  const analytics = useStore(getAnalytics);

  const [qty, setQty] = useState({});
  const [message, setMessage] = useState({ text: "", error: false });

  const nameOf = (id) => flavours.find((f) => f.id === id)?.name || "Removed flavour";
  const lowStock = flavours.filter((f) => f.stock <= LOW_STOCK_LIMIT);

  const todayLogs = logs.filter((l) => l.date.slice(0, 10) === today());
  const sum = (type) => todayLogs.filter((l) => l.type === type).reduce((s, l) => s + l.quantity, 0);

  const popular = analytics.flavourRanking.slice(0, 2);
  const slow = analytics.flavourRanking.slice(-2);

  const act = async (kind, flavour) => {
    try {
      await (kind === "restock" ? restockFlavour : recordWaste)(flavour.id, qty[flavour.id]);
      setQty({ ...qty, [flavour.id]: "" });
      setMessage({ text: `${kind === "restock" ? "Restocked" : "Recorded waste for"} ${flavour.name}.`, error: false });
    } catch (err) {
      setMessage({ text: err.message, error: true });
    }
  };

  return (
    <main className="admin-page">
      <section className="admin-header">
        <h1>Scoop<em>Cycle</em> Inventory</h1>
        <p>Track stock, record waste and spot what is selling or sitting.</p>
        <AdminTabs />
      </section>

      <section className="admin-container">
        <AnimatePresence>
          {lowStock.length > 0 && (
            <motion.div className="alert-banner" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert">
              <AlertTriangle size={20} />
              <div>
                <strong>Low stock alert</strong>
                <span>{lowStock.map((f) => `${f.name} (${f.stock})`).join(", ")}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="stat-grid three">
          <div className="stat-card"><div><strong>{sum("sale")}</strong><span>Sold today</span></div></div>
          <div className="stat-card"><div><strong>{sum("waste")}</strong><span>Wasted today</span></div></div>
          <div className="stat-card"><div><strong>{sum("restock")}</strong><span>Restocked today</span></div></div>
        </div>

        <div className="two-panels">
          <div className="panel">
            <div className="panel-head"><h2><Flame size={18} /> Popular</h2></div>
            <ul className="mini-list">{popular.map((f) => <li key={f.name}>{f.name}<strong>{f.units} sold</strong></li>)}</ul>
          </div>
          <div className="panel">
            <div className="panel-head"><h2><Snail size={18} /> Slow-moving</h2></div>
            <ul className="mini-list">{slow.map((f) => <li key={f.name}>{f.name}<strong>{f.units} sold</strong></li>)}</ul>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Stock by flavour</h2></div>
          {message.text && <p className={message.error ? "form-error" : "form-ok"} role="status">{message.text}</p>}
          <div className="table-wrap">
            <table>
              <thead><tr><th>Flavour</th><th>Stock</th><th>Quantity</th><th>Update</th></tr></thead>
              <tbody>
                {flavours.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td>
                      <span className={`pill ${f.stock === 0 ? "out" : f.stock <= LOW_STOCK_LIMIT ? "low" : "ok"}`}>
                        {f.stock === 0 ? "Out" : f.stock}
                      </span>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        className="qty-input"
                        value={qty[f.id] ?? ""}
                        onChange={(e) => setQty({ ...qty, [f.id]: e.target.value })}
                        aria-label={`Quantity for ${f.name}`}
                      />
                    </td>
                    <td className="row-actions wide">
                      <button type="button" onClick={() => act("restock", f)}><PackagePlus size={15} /> Restock</button>
                      <button type="button" className="danger" onClick={() => act("waste", f)}><Trash2 size={15} /> Waste</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Activity log</h2></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Flavour</th><th>Activity</th><th>Qty</th></tr></thead>
              <tbody>
                {logs.slice(0, 12).map((l) => (
                  <tr key={l.id}>
                    <td>{new Date(l.date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                    <td>{nameOf(l.flavourId)}</td>
                    <td><span className={`pill ${l.type === "waste" ? "low" : l.type === "restock" ? "ok" : "neutral"}`}>{l.type}</span></td>
                    <td>{l.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Inventory;
