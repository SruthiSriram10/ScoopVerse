import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion
} from "framer-motion";
import ScoopVisual from "./ScoopVisual.jsx";

// The hero ice cream swaps between these every few seconds.
const builds = [
  { name: "Berry Blast", flavours: ["Mango", "Strawberry", "Blueberry"], toppings: ["Cherries", "Sprinkles"], sauces: ["Chocolate Sauce"], container: "Waffle Cone" },
  { name: "Choco Dream", flavours: ["Vanilla", "Chocolate", "Butterscotch"], toppings: ["Almonds", "Chocolate Chips"], sauces: ["Caramel Sauce"], container: "Waffle Cone" },
  { name: "Pink Cloud", flavours: ["Vanilla", "Strawberry"], toppings: ["Cherries", "Sprinkles"], sauces: ["Strawberry Sauce", "Chocolate Sauce"], container: "Cup" }
];

// depth: how far the item moves with the mouse (bigger = closer to the viewer)
const orbit = [
  { emoji: "🍓", top: "8%", left: "6%", depth: 1.2, delay: 0 },
  { emoji: "🥭", top: "20%", right: "4%", depth: 0.8, delay: 0.6 },
  { emoji: "🫐", bottom: "26%", left: "2%", depth: 1.6, delay: 1.1 },
  { emoji: "🍒", bottom: "12%", right: "10%", depth: 1, delay: 0.9 },
  { emoji: "🍫", top: "46%", right: "-2%", depth: 1.4, delay: 0.4 }
];

function Parallax({ item, sx, sy }) {
  const x = useTransform(sx, [-0.5, 0.5], [-26 * item.depth, 26 * item.depth]);
  const y = useTransform(sy, [-0.5, 0.5], [-26 * item.depth, 26 * item.depth]);
  return (
    <motion.span
      className="hero-orbit"
      style={{ top: item.top, left: item.left, right: item.right, bottom: item.bottom, x, y }}
      aria-hidden="true"
    >
      <motion.span
        style={{ display: "inline-block" }}
        animate={{ y: [0, -14, 0], rotate: [0, 10, -10, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, delay: item.delay, ease: "easeInOut" }}
      >
        {item.emoji}
      </motion.span>
    </motion.span>
  );
}

export default function HeroArt() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 16 });
  const sy = useSpring(my, { stiffness: 90, damping: 16 });
  const tiltY = useTransform(sx, [-0.5, 0.5], [-8, 8]);
  const tiltX = useTransform(sy, [-0.5, 0.5], [6, -6]);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % builds.length), 5200);
    return () => clearInterval(timer);
  }, [reduce]);

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const build = builds[index];

  return (
    <div className="hero-art" onMouseMove={onMove} onMouseLeave={onLeave}>
      <span className="hero-blob" aria-hidden="true" />

      {/* sparkles */}
      {[["12%", "34%", 0], ["82%", "62%", 0.7], ["70%", "6%", 1.3]].map(([left, top, delay]) => (
        <motion.svg
          key={left}
          className="hero-spark"
          viewBox="-16 -16 32 32"
          style={{ left, top }}
          animate={{ scale: [0.4, 1.1, 0.4], opacity: [0.3, 1, 0.3], rotate: [0, 90, 180] }}
          transition={{ duration: 2.6, repeat: Infinity, delay }}
          aria-hidden="true"
        >
          <path d="M0-14 L3-3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3-3Z" fill="#fff" />
        </motion.svg>
      ))}

      {orbit.map((o) => (
        <Parallax key={o.emoji} item={o} sx={sx} sy={sy} />
      ))}

      {/* spinning stamp */}
      <motion.div
        className="hero-stamp"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120">
          <defs><path id="stamp-circle" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
          <text fontSize="11.5" fontWeight="700" fill="#C85F88">
            <textPath href="#stamp-circle" textLength="270" lengthAdjust="spacing">FRESH • HANDMADE • SCOOPVERSE •</textPath>
          </text>
        </svg>
        <span>🍦</span>
      </motion.div>

      <motion.div style={{ rotateY: tiltY, rotateX: tiltX, transformPerspective: 900 }} className="hero-scoop">
        <AnimatePresence mode="wait">
          <motion.div
            key={build.name}
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.92 }}
            transition={{ duration: 0.45 }}
            role="img"
            aria-label={`${build.name}: a ${build.container.toLowerCase()} with ${build.flavours.join(", ")}`}
          >
            <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
              <ScoopVisual build={build} size="lg" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.span
          key={build.name}
          className="hero-name"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
        >
          {build.name}
        </motion.span>
      </AnimatePresence>

      <div className="hero-dots" role="tablist" aria-label="Choose an ice cream">
        {builds.map((b, i) => (
          <button
            key={b.name}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={b.name}
            className={i === index ? "on" : ""}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
