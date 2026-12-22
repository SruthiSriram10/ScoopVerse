import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScoopVisual from "./ScoopVisual.jsx";
import { INGREDIENT_EMOJI, FLAVOUR_COLOUR, SAUCE_COLOUR } from "./scoopData.js";

/*
  Full-screen "add to cart" moment for ScoopLab:
    1. gather   - every chosen ingredient flies in from around the screen
    2. assemble - they merge into the finished scoop
    3. fly      - the scoop shrinks and flies into the cart button
  `onDone` runs when the scoop lands (or when the visitor clicks to skip).
*/
export default function AssembleToCart({ build, onDone }) {
  const [phase, setPhase] = useState("gather");
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  // where the scoop should land: the centre of the cart button in the navbar
  const [target] = useState(() => {
    const cart = document.querySelector(".cart-button");
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    if (!cart) return { x: window.innerWidth / 2 - cx + cx * 0.9, y: -cy + 40 };
    const r = cart.getBoundingClientRect();
    return { x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy };
  });

  // ingredients that fly in, in the order they were chosen
  const [parts] = useState(() => {
    const names = [
      ...build.flavours.map((n) => ({ n, kind: "flavour" })),
      ...build.toppings.map((n) => ({ n, kind: "topping" })),
      ...build.sauces.map((n) => ({ n, kind: "sauce" })),
      { n: build.container, kind: "container" }
    ];
    const w = window.innerWidth;
    const h = window.innerHeight;
    return names.map(({ n: name, kind }, i) => {
      const angle = (i / names.length) * Math.PI * 2 - Math.PI / 2;
      return {
        key: `${name}-${i}`,
        kind,
        emoji: INGREDIENT_EMOJI[name],
        colour: kind === "flavour" ? FLAVOUR_COLOUR[name] : kind === "sauce" ? SAUCE_COLOUR[name] : null,
        x: Math.cos(angle) * Math.min(w * 0.42, 420),
        y: Math.sin(angle) * Math.min(h * 0.36, 300),
        delay: i * 0.1
      };
    });
  });

  useEffect(() => {
    const gatherMs = 700 + parts.length * 100;
    const t1 = setTimeout(() => setPhase("assemble"), gatherMs);
    const t2 = setTimeout(() => setPhase("fly"), gatherMs + 750);
    const t3 = setTimeout(finish, gatherMs + 750 + 800);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [parts.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const caption = phase === "gather" ? "Gathering your ingredients…" : phase === "assemble" ? "Scooping it up! 🍨" : "Off to your cart!";

  return (
    <motion.div
      className="assemble-overlay"
      exit={{ opacity: 0 }}
      onClick={finish}
      role="status"
      aria-live="polite"
    >
      {/* only the backdrop fades out, so the scoop stays visible on its way to the cart */}
      <motion.div
        className="assemble-bg"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === "fly" ? 0 : 1 }}
        transition={{ duration: phase === "fly" ? 0.5 : 0.25 }}
      />
      <motion.div className="assemble-text" animate={{ opacity: phase === "fly" ? 0 : 1 }} transition={{ duration: 0.3 }}>
        <p className="assemble-caption">{caption}</p>
        <span className="assemble-skip">Click anywhere to skip</span>
      </motion.div>

      <div className="assemble-stage">
        {/* ingredients flying in */}
        <AnimatePresence>
          {phase === "gather" &&
            parts.map((p) => (
              <motion.span
                key={p.key}
                className="assemble-part"
                initial={{ x: p.x, y: p.y, scale: 0.5, opacity: 0, rotate: -90 }}
                animate={{ x: 0, y: 0, scale: 1.1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0, opacity: 0, transition: { duration: 0.15, delay: 0 } }}
                transition={{ type: "spring", stiffness: 120, damping: 14, delay: p.delay }}
              >
                {p.colour ? (
                  <i className={`assemble-blob ${p.kind}`} style={{ background: p.colour }} />
                ) : (
                  p.emoji
                )}
              </motion.span>
            ))}
        </AnimatePresence>

        {/* the finished scoop appears, then flies to the cart */}
        {phase !== "gather" && (
          <motion.div
            className="assemble-result"
            initial={{ scale: 0.2, opacity: 0, rotate: -12 }}
            animate={
              phase === "assemble"
                ? { scale: 1, opacity: 1, rotate: 0 }
                : { x: target.x, y: target.y, scale: 0.14, opacity: 0.85, rotate: 12 }
            }
            transition={
              phase === "assemble"
                ? { type: "spring", stiffness: 260, damping: 13 }
                : { duration: 0.8, ease: [0.5, 0, 0.8, 0.4] }
            }
          >
            <ScoopVisual build={build} size="lg" animate={false} />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
