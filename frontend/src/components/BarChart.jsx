import { useState } from "react";
import { motion } from "framer-motion";

/*
  Single-series vertical bar chart drawn in SVG.
  data: [{ label, value }]  ·  format: value -> string
  Hovering (or focusing) a bar shows a tooltip. Bars have a wider invisible
  hit area than the visible mark, and the grid is kept quiet.
*/
export default function BarChart({ data, format = (v) => v, height = 220, width = 640, ariaLabel }) {
  const [active, setActive] = useState(null);
  const pad = { top: 16, right: 12, bottom: 34, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const max = Math.max(...data.map((d) => d.value), 1);
  // round the axis max up to a tidy number
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const top = Math.ceil(max / magnitude) * magnitude;
  const ticks = [0, 0.5, 1].map((t) => Math.round(top * t));

  const slot = innerW / data.length;
  const barW = Math.min(26, slot * 0.6);
  const y = (v) => pad.top + innerH - (v / top) * innerH;

  const showLabel = (i) => data.length <= 7 || i % 2 === 0;

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel} className="bar-chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} className="grid-line" />
            <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" className="axis-text">{format(t)}</text>
          </g>
        ))}

        {data.map((d, i) => {
          const cx = pad.left + slot * i + slot / 2;
          const h = Math.max((d.value / top) * innerH, d.value > 0 ? 2 : 0);
          return (
            <g key={d.label}>
              <motion.rect
                x={cx - barW / 2}
                width={barW}
                rx={4}
                className={`bar ${active === i ? "active" : ""}`}
                initial={{ height: 0, y: pad.top + innerH }}
                animate={{ height: h, y: pad.top + innerH - h }}
                transition={{ duration: 0.6, delay: i * 0.03, ease: "easeOut" }}
              />
              {/* invisible, wider hit target */}
              <rect
                x={cx - slot / 2}
                y={pad.top}
                width={slot}
                height={innerH}
                fill="transparent"
                tabIndex={0}
                role="img"
                aria-label={`${d.label}: ${format(d.value)}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              />
              {showLabel(i) && (
                <text x={cx} y={height - 12} textAnchor="middle" className="axis-text">{d.label}</text>
              )}
            </g>
          );
        })}
      </svg>

      {active !== null && (
        <div
          className="chart-tooltip"
          style={{ left: `${((pad.left + slot * active + slot / 2) / width) * 100}%` }}
        >
          <strong>{format(data[active].value)}</strong>
          <span>{data[active].label}</span>
        </div>
      )}
    </div>
  );
}
