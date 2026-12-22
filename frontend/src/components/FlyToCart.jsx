import { createPortal } from "react-dom";
import { motion } from "framer-motion";

/*
  Product pictures that shrink and fly into the cart button.
  Each flyer = { id, src, from: {left, top, width, height}, dx, dy }.
  `onLand(flyer)` runs when it reaches the cart.
*/
export default function FlyToCart({ flyers, onLand }) {
  return createPortal(
    <>
      {flyers.map((f) => (
        <motion.img
          key={f.id}
          src={f.src}
          alt=""
          className="fly-img"
          style={{ left: f.from.left, top: f.from.top, width: f.from.width, height: f.from.height }}
          initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, borderRadius: "18px" }}
          animate={{ x: f.dx, y: f.dy, scale: 0.1, rotate: 220, opacity: 0.7, borderRadius: "50%" }}
          transition={{ duration: 0.9, ease: [0.45, 0, 0.7, 0.35] }}
          onAnimationComplete={() => onLand(f)}
        />
      ))}
    </>,
    document.body
  );
}
