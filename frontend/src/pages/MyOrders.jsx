import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ChefHat, CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getOrders } from "../services/store.js";
import { useStore } from "../hooks.js";
import "../styles/Account.css";

const steps = ["Preparing", "Ready", "Delivered"];
const methodName = { upi: "UPI", card: "Card", cod: "Cash" };
const payLabel = ({ method, status }) =>
  status === "refunded" ? "Refunded"
  : status === "pending" ? "Pay on delivery"
  : `Paid · ${methodName[method]}`;
const icons = { Preparing: ChefHat, Ready: Package, Delivered: CheckCircle2 };

function MyOrders() {
  const { user } = useAuth();
  const orders = useStore(() => getOrders(user.id));

  return (
    <main className="account-page">
      <section className="account-hero">
        <span>📦 ORDER TRACKER</span>
        <h1>My <em>Orders</em></h1>
        <p>Follow your scoops from our kitchen to your hands.</p>
      </section>

      <section className="account-container">
        {orders.length === 0 ? (
          <div className="account-empty">
            <img src="/images/dailyfina-dessert-25850_512.gif" alt="" />
            <h2>No orders yet</h2>
            <p>Your orders will show up here once you check out.</p>
            <Link to="/menu" className="account-btn">Browse Flavours</Link>
          </div>
        ) : (
          <div className="order-list">
            {orders.map((order, i) => {
              const stepIndex = steps.indexOf(order.status);
              return (
                <motion.article
                  key={order.id}
                  className="order-card"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <header>
                    <div>
                      <h3>Order #{order.id}</h3>
                      <small>{new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                    </div>
                    <div className="order-money">
                      <strong>₹{order.total}</strong>
                      {order.payment && (
                        <span className={`pay-badge ${order.payment.status}`}>
                          {payLabel(order.payment)}
                        </span>
                      )}
                    </div>
                  </header>

                  {order.status === "Cancelled" ? (
                    <p className="order-cancelled"><XCircle size={16} /> This order was cancelled.</p>
                  ) : (
                    <ol className="order-progress" aria-label={`Status: ${order.status}`}>
                      {steps.map((step, n) => {
                        const Icon = icons[step];
                        return (
                          <li key={step} className={n <= stepIndex ? "done" : ""}>
                            <motion.span
                              className="dot"
                              animate={n === stepIndex && step !== "Delivered" ? { scale: [1, 1.18, 1] } : {}}
                              transition={{ repeat: Infinity, duration: 1.4 }}
                            >
                              <Icon size={16} />
                            </motion.span>
                            {step}
                          </li>
                        );
                      })}
                    </ol>
                  )}

                  <ul className="order-items">
                    {order.items.map((item, n) => (
                      <li key={n}>
                        <span>{item.quantity} × {item.name}</span>
                        <span>₹{item.price * item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default MyOrders;
