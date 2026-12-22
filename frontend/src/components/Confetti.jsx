import { motion } from "framer-motion";
import { useMemo } from "react";

// Deterministic spread so the component stays pure: the same index always
// gives the same value, and burstKey shifts the pattern between bursts.
const spread = (i, salt) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const pieces = ["🍓", "🍫", "🍦", "✨", "🍒", "🌈", "💗", "🍨"];

// A short burst of falling emoji. Mount it when something worth celebrating
// happens and unmount (or change `burstKey`) to play it again.
export default function Confetti({ burstKey = 0, count = 22 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        emoji: pieces[i % pieces.length],
        x: spread(i, burstKey + 1) * 100,
        drift: (spread(i, burstKey + 2) - 0.5) * 160,
        delay: spread(i, burstKey + 3) * 0.4,
        duration: 1.6 + spread(i, burstKey + 4) * 1.2,
        size: 18 + spread(i, burstKey + 5) * 16
      })),
    [burstKey, count]
  );

  return (
    <div className="confetti-layer" aria-hidden="true">
      {items.map((p) => (
        <motion.span
          key={`${burstKey}-${p.id}`}
          style={{ left: `${p.x}%`, fontSize: p.size }}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: "100vh", x: p.drift, opacity: 0, rotate: 360 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        >
          {p.emoji}
        </motion.span>
      ))}
    </div>
  );
}
