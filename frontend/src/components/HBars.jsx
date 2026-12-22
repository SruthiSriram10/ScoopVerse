import { motion } from "framer-motion";

// Horizontal ranked bars: one hue, label left, value right.
export default function HBars({ data, unit = "" }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="hbars">
      {data.map((d, i) => (
        <li key={d.label}>
          <span className="hbar-label">{d.label}</span>
          <span className="hbar-track">
            <motion.span
              className="hbar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${(d.value / max) * 100}%` }}
              transition={{ duration: 0.7, delay: i * 0.06, ease: "easeOut" }}
            />
          </span>
          <strong>{d.value}{unit}</strong>
        </li>
      ))}
    </ul>
  );
}
