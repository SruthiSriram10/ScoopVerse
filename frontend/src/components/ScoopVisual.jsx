import { useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { INGREDIENT_EMOJI, FLAVOUR_COLOUR, SAUCE_COLOUR } from "./scoopData.js";

/*
  A drawn ice cream (SVG). The first flavour you pick is the bottom scoop and
  each new one stacks on top. Sauce drips over the top scoop and toppings sit
  on it. The cone or cup is drawn in front of the bottom scoop.

  build   = { flavours, toppings, sauces, container: "Cup" | "Waffle Cone" }
  size    = "sm" (cart) | "md" (recipe cards) | "lg" (ScoopLab, animation)
  animate = springy entrance for newly added parts
*/

const R = 32; // scoop radius
const BOTTOM_Y = 112; // centre of the bottom scoop
const STEP = 38; // vertical distance between scoops

// [x offset, length] of the sauce drips hanging down from the cap
const DRIPS = [
  [[-22, 16], [-8, 28], [8, 12], [22, 22]],
  [[-27, 10], [-14, 18], [2, 30], [16, 14], [27, 20]]
];

const TOPPING_SPOTS = [[-14, -30], [6, -35], [20, -26]];

function Scoop({ cx, cy, colour, uid, animate, skirt }) {
  return (
    <motion.g
      initial={animate ? { y: -90, opacity: 0, scale: 0.4 } : false}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.3 }}
      transition={{ type: "spring", stiffness: 300, damping: 15 }}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      {/* scalloped skirt at the bottom of the scoop */}
      {skirt && [-24, -12, 0, 12, 24].map((dx) => (
        <circle key={dx} cx={cx + dx} cy={cy + R - 6} r="8.5" fill={colour} />
      ))}
      <circle cx={cx} cy={cy} r={R} fill={colour} />
      {/* soft shading and highlight */}
      <circle cx={cx} cy={cy} r={R} fill={`url(#shade-${uid})`} />
      <ellipse cx={cx - 12} cy={cy - 14} rx="9" ry="5.5" fill="#fff" opacity="0.38" transform={`rotate(-30 ${cx - 12} ${cy - 14})`} />
    </motion.g>
  );
}

export default function ScoopVisual({ build, size = "md", animate = true }) {
  const { flavours = [], toppings = [], sauces = [], container = "Cup" } = build;
  const uid = useId().replace(/:/g, "");
  const topCy = BOTTOM_Y - STEP * Math.max(flavours.length - 1, 0);
  const isCone = container === "Waffle Cone";

  return (
    <div className={`scoop-visual ${size}`} aria-hidden="true">
      <svg viewBox="0 -24 120 244" overflow="visible">
        <defs>
          <radialGradient id={`shade-${uid}`} cx="40%" cy="35%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.16" />
          </radialGradient>
          <clipPath id={`cone-${uid}`}>
            <polygon points="28,120 92,120 60,216" />
          </clipPath>
          {/* the sauce is clipped to the top scoop */}
          <clipPath id={`cap-${uid}`}>
            <circle cx="0" cy="0" r={R} />
          </clipPath>
        </defs>

        {/* scoops: first picked is at the bottom */}
        <AnimatePresence>
          {flavours.map((name, i) => (
            <Scoop
              key={name}
              cx={60}
              cy={BOTTOM_Y - STEP * i}
              colour={FLAVOUR_COLOUR[name] || "#F8BBD0"}
              uid={uid}
              animate={animate}
              skirt={i > 0}
            />
          ))}
        </AnimatePresence>

        {/* sauce + toppings follow the top scoop as it moves up */}
        {flavours.length > 0 && (
          <motion.g
            initial={false}
            animate={{ x: 60, y: topCy }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
          >
            <g clipPath={`url(#cap-${uid})`}>
              <AnimatePresence>
                {sauces.map((name, i) => (
                  <motion.g
                    key={name}
                    fill={SAUCE_COLOUR[name] || "#5A3028"}
                    initial={animate ? { scaleY: 0, opacity: 0 } : false}
                    animate={{ scaleY: 1, opacity: 0.95 }}
                    exit={{ scaleY: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "top" }}
                  >
                    <rect x={-R - 2} y={-R - 2} width={R * 2 + 4} height={i === 0 ? 30 : 22} />
                    {DRIPS[i % 2].map(([x, len]) => (
                      <rect key={x} x={x - 4.5} y={i === 0 ? 24 - 4 : 16 - 4} width="9" height={len + 4} rx="4.5" />
                    ))}
                    <rect x={-R - 2} y={-R - 2} width={R * 2 + 4} height={i === 0 ? 30 : 22} />
                  </motion.g>
                ))}
              </AnimatePresence>
            </g>

            <AnimatePresence>
              {toppings.map((name, i) => {
                const [dx, dy] = TOPPING_SPOTS[i % 3];
                return (
                  <motion.text
                    key={name}
                    x={dx}
                    fontSize="17"
                    textAnchor="middle"
                    initial={animate ? { y: dy - 50, opacity: 0 } : false}
                    animate={{ y: dy, opacity: 1 }}
                    exit={{ y: dy - 30, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 13 }}
                  >
                    {INGREDIENT_EMOJI[name]}
                  </motion.text>
                );
              })}
            </AnimatePresence>
          </motion.g>
        )}

        {/* container in front of the bottom scoop */}
        <motion.g
          key={container}
          initial={animate ? { scale: 0.7, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 14 }}
          style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
        >
          {isCone ? (
            <>
              <polygon points="28,120 92,120 60,216" fill="#E8B060" />
              <g clipPath={`url(#cone-${uid})`} stroke="#C98A3B" strokeWidth="2.2" opacity="0.85">
                {[-1, 0, 1, 2, 3, 4].map((n) => (
                  <line key={`a${n}`} x1={20 + n * 17} y1="116" x2={80 + n * 17 - 100} y2="220" />
                ))}
                {[-1, 0, 1, 2, 3, 4].map((n) => (
                  <line key={`b${n}`} x1={100 - n * 17} y1="116" x2={40 - n * 17 + 100} y2="220" />
                ))}
              </g>
              <rect x="24" y="114" width="72" height="10" rx="5" fill="#D79A48" />
            </>
          ) : (
            <>
              <path d="M26 124 H94 L85 210 Q84 216 78 216 H42 Q36 216 35 210 Z" fill="#F8BBD0" />
              <path d="M44 124 H52 L52 216 H44 Z M68 124 H76 L76 216 H68 Z" fill="#fff" opacity="0.55" />
              <rect x="22" y="116" width="76" height="11" rx="5.5" fill="#E88EAF" />
            </>
          )}
        </motion.g>
      </svg>
    </div>
  );
}
