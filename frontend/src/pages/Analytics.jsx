import { useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Table2, BarChart3, AlertTriangle } from "lucide-react";
import AdminTabs from "../components/AdminTabs.jsx";
import BarChart from "../components/BarChart.jsx";
import HBars from "../components/HBars.jsx";
import { getAnalytics } from "../services/store.js";
import { useStore } from "../hooks.js";
import "../styles/Admin.css";

const rupees = (v) => `₹${Number(v).toLocaleString("en-IN")}`;

function Analytics() {
  const data = useStore(getAnalytics);
  const [metric, setMetric] = useState("revenue");
  const [asTable, setAsTable] = useState(false);

  const dailyData = data.daily.map((d) => ({ label: d.label, value: d[metric] }));
  const fmt = metric === "revenue" ? rupees : (v) => `${v} orders`;

  const weekChange =
    data.weekly[0].revenue > 0
      ? Math.round(((data.weekly[1].revenue - data.weekly[0].revenue) / data.weekly[0].revenue) * 100)
      : null;

  const popular = data.flavourRanking.slice(0, 3).map((f) => f.name);
  const slow = data.flavourRanking.slice(-2).map((f) => f.name);

  return (
    <main className="admin-page">
      <section className="admin-header">
        <h1>Sales <em>Analytics</em></h1>
        <p>See what sells, how the week is going and what to prepare next.</p>
        <AdminTabs />
      </section>

      <section className="admin-container">
        <div className="stat-grid three">
          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div><strong>{data.totalOrders}</strong><span>Total orders</span></div>
          </motion.div>
          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
            <div><strong>{rupees(data.totalRevenue)}</strong><span>Total revenue</span></div>
          </motion.div>
          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
            <TrendingUp size={22} />
            <div>
              <strong>{weekChange === null ? "–" : `${weekChange > 0 ? "+" : ""}${weekChange}%`}</strong>
              <span>Revenue vs last week</span>
            </div>
          </motion.div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Daily sales, last 14 days</h2>
            <div className="chart-controls">
              <div className="segmented" role="group" aria-label="Metric">
                <button type="button" className={metric === "revenue" ? "active" : ""} onClick={() => setMetric("revenue")}>Revenue</button>
                <button type="button" className={metric === "orders" ? "active" : ""} onClick={() => setMetric("orders")}>Orders</button>
              </div>
              <button type="button" className="icon-toggle" onClick={() => setAsTable(!asTable)} aria-pressed={asTable}>
                {asTable ? <><BarChart3 size={15} /> Chart</> : <><Table2 size={15} /> Table</>}
              </button>
            </div>
          </div>

          {asTable ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Orders</th><th>Revenue</th></tr></thead>
                <tbody>
                  {data.daily.map((d) => (
                    <tr key={d.date}><td>{d.label}</td><td>{d.orders}</td><td>{rupees(d.revenue)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <BarChart data={dailyData} format={fmt} ariaLabel={`Daily ${metric} for the last 14 days`} />
          )}
        </div>

        <div className="two-panels">
          <div className="panel">
            <div className="panel-head"><h2>Weekly sales</h2></div>
            <BarChart
              data={data.weekly.map((w) => ({ label: w.label, value: w.revenue }))}
              format={rupees}
              height={240}
              width={380}
              ariaLabel="Revenue this week compared with last week"
            />
          </div>

          <div className="panel">
            <div className="panel-head"><h2>Most popular flavours</h2></div>
            <HBars data={data.flavourRanking.map((f) => ({ label: f.name, value: f.units }))} unit=" sold" />
            <p className="insight">
              <strong>Popular:</strong> {popular.join(", ")}. <strong>Slow-moving:</strong> {slow.join(", ")}.
            </p>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Demand forecast, next 7 days</h2>
          </div>
          <p className="muted">
            Estimated from the average units sold per day over the last 7 days.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Flavour</th><th>Avg / day</th><th>Expected next 7 days</th><th>In stock</th><th>Action</th></tr>
              </thead>
              <tbody>
                {data.forecast.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td>{f.perDay}</td>
                    <td>{f.next7}</td>
                    <td>{f.stock}</td>
                    <td>
                      {f.shortfall > 0 ? (
                        <span className="pill low"><AlertTriangle size={13} /> Restock {f.shortfall}+</span>
                      ) : (
                        <span className="pill ok">Enough</span>
                      )}
                    </td>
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

export default Analytics;
