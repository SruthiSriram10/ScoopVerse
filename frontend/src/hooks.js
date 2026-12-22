import { useEffect, useState } from "react";
import { useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { subscribe } from "./services/store.js";

// Re-run a store getter whenever the store changes.
export function useStore(getter) {
  const [value, setValue] = useState(getter);
  useEffect(() => subscribe(() => setValue(getter())), []); // eslint-disable-line react-hooks/exhaustive-deps
  return value;
}

// 3D tilt that follows the pointer. Spread the result onto a motion element:
//   const tilt = useTilt(); <motion.article style={tilt.style} onMouseMove={tilt.onMouseMove} onMouseLeave={tilt.onMouseLeave} />
export function useTilt(max = 7) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 220, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 220, damping: 18 });

  return {
    style: { rotateX, rotateY, transformPerspective: 900 },
    onMouseMove: (e) => {
      if (reduce) return;
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry.set(px * max * 2);
      rx.set(-py * max * 2);
    },
    onMouseLeave: () => {
      rx.set(0);
      ry.set(0);
    }
  };
}
