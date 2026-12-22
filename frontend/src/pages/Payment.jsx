import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Smartphone, CreditCard, Banknote, Lock, ShieldCheck, ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { placeOrder } from "../services/store.js";
import Confetti from "../components/Confetti.jsx";
import "../styles/Payment.css";

/* ---------- small helpers ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const digits = (v) => v.replace(/\D/g, "");
const formatCard = (v) => digits(v).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (v) => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

// Luhn check: catches typos in card numbers before anything is "sent".
function luhn(num) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return num.length >= 13 && sum % 10 === 0;
}

function brandOf(num) {
  if (/^4/.test(num)) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(num)) return "Mastercard";
  if (/^3[47]/.test(num)) return "AMEX";
  if (/^(60|65|81|82|508)/.test(num)) return "RuPay";
  return "";
}

function expiryError(v) {
  const m = v.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return "Enter expiry as MM/YY.";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "Month must be 01 to 12.";
  const now = new Date();
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "This card has expired.";
  return "";
}

const UPI_RE = /^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z]{2,32}$/;
const UPI_APPS = [
  { name: "GPay", handle: "@okaxis" },
  { name: "PhonePe", handle: "@ybl" },
  { name: "Paytm", handle: "@paytm" }
];

const METHODS = [
  { id: "upi", label: "UPI", hint: "GPay, PhonePe, Paytm", icon: Smartphone },
  { id: "card", label: "Card", hint: "Credit or debit", icon: CreditCard },
  { id: "cod", label: "Cash", hint: "Pay on delivery", icon: Banknote }
];
const METHOD_NAME = { upi: "UPI", card: "Card", cod: "Cash on delivery" };

function Payment() {
  const { cartItems, cartTotal, cartCount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [method, setMethod] = useState("upi");
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [flip, setFlip] = useState(false);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | processing
  const [stage, setStage] = useState("");
  const [failure, setFailure] = useState("");
  const [receipt, setReceipt] = useState(null);

  // After paying, the cart is empty, but the receipt must stay on screen.
  if (!receipt && cartItems.length === 0) return <Navigate to="/cart" replace />;

  const cardDigits = digits(card.number);
  const brand = brandOf(cardDigits);
  const cvvLen = brand === "AMEX" ? 4 : 3;

  const setField = (key) => (e) => {
    let value = e.target.value;
    if (key === "number") value = formatCard(value);
    if (key === "expiry") value = formatExpiry(value);
    if (key === "cvv") value = digits(value).slice(0, 4);
    if (key === "name") value = value.replace(/[^a-zA-Z .'-]/g, "").slice(0, 40);
    setCard((c) => ({ ...c, [key]: value }));
    setErrors((er) => ({ ...er, [key]: "" }));
  };

  const validate = () => {
    const er = {};
    if (method === "upi" && !UPI_RE.test(upi.trim())) er.upi = "Enter a valid UPI ID, like name@okaxis.";
    if (method === "card") {
      if (!luhn(cardDigits)) er.number = "That card number doesn't look right.";
      if (card.name.trim().length < 2) er.name = "Enter the name on the card.";
      er.expiry = expiryError(card.expiry);
      if (card.cvv.length !== cvvLen) er.cvv = `CVV is ${cvvLen} digits.`;
    }
    Object.keys(er).forEach((k) => !er[k] && delete er[k]);
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const pay = async (e) => {
    e.preventDefault();
    if (status === "processing") return;
    setFailure("");
    if (!validate()) return;

    setStatus("processing");
    try {
      // Simulated payment. Replace this block with your gateway (Razorpay, Stripe...) later.
      if (method === "upi") {
        setStage("Sending a request to your UPI app...");
        await sleep(1100);
        setStage("Waiting for you to approve...");
        await sleep(1300);
      } else if (method === "card") {
        setStage("Contacting your bank...");
        await sleep(1200);
        setStage("Verifying...");
        await sleep(900);
        if (cardDigits === "4000000000000002") throw new Error("Your card was declined. Please try another card or payment method.");
      } else {
        setStage("Placing your order...");
        await sleep(500);
      }

      setStage("Confirming your order...");
      // Only the method goes to the order. Card numbers and UPI ids are never stored.
      const order = await placeOrder(user.id, cartItems, { method });
      setReceipt(order);
      clearCart();
    } catch (err) {
      setFailure(err.message);
    } finally {
      setStatus("idle");
      setStage("");
    }
  };

  /* ---------- success ---------- */
  if (receipt) {
    const paid = receipt.payment?.status === "paid";
    return (
      <main className="pay-page">
        <section className="pay-success">
          <Confetti />
          <motion.div className="pay-tick" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }}>
            <CheckCircle2 size={64} />
          </motion.div>
          <h1>{paid ? "Payment successful!" : "Order confirmed!"} 🎉</h1>
          <p>{paid ? "Thank you! Your scoops are being prepared." : "Please keep the cash ready. Your scoops are being prepared."}</p>

          <dl className="pay-receipt">
            <div><dt>Order</dt><dd>#{receipt.id}</dd></div>
            <div><dt>Amount</dt><dd>₹{receipt.total}</dd></div>
            <div><dt>Payment</dt><dd>{METHOD_NAME[receipt.payment?.method]}</dd></div>
            <div><dt>Status</dt><dd className={paid ? "ok" : "due"}>{paid ? "Paid" : "Pay on delivery"}</dd></div>
            {receipt.payment?.reference && <div><dt>Reference</dt><dd>{receipt.payment.reference}</dd></div>}
          </dl>

          <div className="pay-actions">
            <Link to="/my-orders" className="pay-btn">Track my order</Link>
            <Link to="/menu" className="pay-btn ghost">Order more</Link>
          </div>
        </section>
      </main>
    );
  }

  /* ---------- form ---------- */
  const field = (id, label, input, error) => (
    <label className={`pay-field ${error ? "bad" : ""}`} htmlFor={id}>
      <span>{label}</span>
      {input}
      {error && <small role="alert">{error}</small>}
    </label>
  );

  return (
    <main className="pay-page">
      <section className="pay-hero">
        <span>🔒 SECURE CHECKOUT</span>
        <h1>Complete your <em>payment</em></h1>
        <p>Choose how you'd like to pay for your {cartCount} {cartCount === 1 ? "scoop" : "scoops"}.</p>
      </section>

      <div className="pay-layout">
        <form className="pay-card" onSubmit={pay} noValidate>
          <div className="pay-methods" role="radiogroup" aria-label="Payment method">
            {METHODS.map(({ id, label, hint, icon: Icon }) => (
              <button type="button" key={id} role="radio" aria-checked={method === id}
                className={method === id ? "on" : ""}
                onClick={() => { setMethod(id); setErrors({}); setFailure(""); }}>
                <Icon size={22} />
                <b>{label}</b>
                <small>{hint}</small>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={method} className="pay-body"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

              {method === "upi" && (
                <>
                  {field("upi", "UPI ID",
                    <input id="upi" value={upi} onChange={(e) => { setUpi(e.target.value); setErrors({}); }}
                      placeholder="yourname@okaxis" autoComplete="off" inputMode="email" />, errors.upi)}
                  <div className="upi-apps" aria-label="Quick fill">
                    {UPI_APPS.map((a) => (
                      <button type="button" key={a.name}
                        onClick={() => { setUpi((v) => `${v.split("@")[0]}${a.handle}`); setErrors({}); }}>
                        {a.name}
                      </button>
                    ))}
                  </div>
                  <p className="pay-note">You'll get a payment request in your UPI app. Approve it to confirm.</p>
                </>
              )}

              {method === "card" && (
                <>
                  <div className={`card-preview ${flip ? "flip" : ""} ${brand ? "has-brand" : ""}`} aria-hidden="true">
                    <div className="card-face front">
                      <span className="card-chip" />
                      <span className="card-brand">{brand}</span>
                      <span className="card-num">{(card.number || "•••• •••• •••• ••••").padEnd(19, " ")}</span>
                      <div className="card-meta">
                        <span><small>CARD HOLDER</small>{card.name || "YOUR NAME"}</span>
                        <span><small>EXPIRES</small>{card.expiry || "MM/YY"}</span>
                      </div>
                    </div>
                    <div className="card-face back">
                      <span className="card-strip" />
                      <span className="card-cvv"><small>CVV</small>{card.cvv.replace(/./g, "•") || "•••"}</span>
                    </div>
                  </div>

                  {field("cc-number", "Card number",
                    <input id="cc-number" value={card.number} onChange={setField("number")} placeholder="1234 5678 9012 3456"
                      inputMode="numeric" autoComplete="cc-number" onFocus={() => setFlip(false)} />, errors.number)}
                  {field("cc-name", "Name on card",
                    <input id="cc-name" value={card.name} onChange={setField("name")} placeholder="As printed on the card"
                      autoComplete="cc-name" onFocus={() => setFlip(false)} />, errors.name)}
                  <div className="pay-row">
                    {field("cc-exp", "Expiry",
                      <input id="cc-exp" value={card.expiry} onChange={setField("expiry")} placeholder="MM/YY"
                        inputMode="numeric" autoComplete="cc-exp" onFocus={() => setFlip(false)} />, errors.expiry)}
                    {field("cc-cvv", "CVV",
                      <input id="cc-cvv" type="password" value={card.cvv} onChange={setField("cvv")} placeholder={"•".repeat(cvvLen)}
                        inputMode="numeric" autoComplete="cc-csc" onFocus={() => setFlip(true)} onBlur={() => setFlip(false)} />, errors.cvv)}
                  </div>
                </>
              )}

              {method === "cod" && (
                <div className="cod-box">
                  <Banknote size={36} />
                  <div>
                    <b>Pay when your scoops arrive</b>
                    <p>Keep ₹{cartTotal} ready. Exact change helps our delivery team.</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence>
            {failure && (
              <motion.p className="pay-error" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <AlertCircle size={18} /> {failure}
              </motion.p>
            )}
          </AnimatePresence>

          <button className="pay-btn big" type="submit" disabled={status === "processing"}>
            {status === "processing"
              ? <><Loader2 size={19} className="spin" /> {stage || "Processing..."}</>
              : <><Lock size={17} /> {method === "cod" ? `Place order · ₹${cartTotal}` : `Pay ₹${cartTotal}`}</>}
          </button>

          <p className="pay-demo">
            <ShieldCheck size={15} />
            Demo checkout: no real money is charged and card or UPI details are never saved.
            Try card 4242 4242 4242 4242 (works) or 4000 0000 0000 0002 (declined).
          </p>
        </form>

        <aside className="pay-summary">
          <h2>Order summary</h2>
          <ul>
            {cartItems.map((item) => (
              <li key={item.id}>
                <span>{item.quantity} × {item.name}</span>
                <b>₹{item.price * item.quantity}</b>
              </li>
            ))}
          </ul>
          <div className="pay-line"><span>Subtotal</span><b>₹{cartTotal}</b></div>
          <div className="pay-line"><span>Delivery</span><b className="free">FREE</b></div>
          <div className="pay-line total"><span>Total</span><b>₹{cartTotal}</b></div>
          <button type="button" className="pay-back" onClick={() => navigate("/cart")} disabled={status === "processing"}>
            <ArrowLeft size={16} /> Back to cart
          </button>
        </aside>
      </div>
    </main>
  );
}

export default Payment;
