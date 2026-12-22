// A gently moving wave edge. Colour it with `fill` to match the section below.
const segments = Array.from({ length: 11 }, () => " t240 0").join("");
const path = `M0 30 q120 -40 240 0${segments} V60 H0 Z`;

export default function Wave({ fill = "#C85F88", className = "" }) {
  return (
    <div className={`wave ${className}`} aria-hidden="true">
      <svg viewBox="0 0 2880 60" preserveAspectRatio="none">
        <path d={path} fill={fill} />
      </svg>
    </div>
  );
}
