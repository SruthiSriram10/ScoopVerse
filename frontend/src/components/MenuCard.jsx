import { useRef } from "react";
import { motion } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import { useTilt } from "../hooks.js";
import { LOW_STOCK_LIMIT } from "../services/store.js";

// One flavour card on the Menu page: tilts with the pointer and flies into the cart.
export default function MenuCard({ item, index, justAdded, onAdd, ref }) {
  const tilt = useTilt(6);
  const imgRef = useRef(null);

  return (
    <motion.article
      ref={ref}
      className="menu-card"
      layout
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.05 }}
      whileHover={{ y: -8 }}
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
    >
      <div className="menu-card-image">
        <img ref={imgRef} src={item.image} alt={item.name} />

        <span>{item.category}</span>

        {item.stock === 0 && <em className="stock-badge out">Sold out</em>}
        {item.stock > 0 && item.stock <= LOW_STOCK_LIMIT && (
          <em className="stock-badge low">Only {item.stock} left</em>
        )}

        <motion.button
          type="button"
          className="menu-favourite"
          aria-label={`Favourite ${item.name}`}
          whileTap={{ scale: 1.5, rotate: -12 }}
        >
          <Heart size={18} />
        </motion.button>
      </div>

      <div className="menu-card-details">
        <h3>{item.name}</h3>
        <p>{item.description}</p>

        <div className="menu-card-bottom">
          <strong>₹{item.price}</strong>

          <motion.button
            type="button"
            onClick={() => onAdd(item, imgRef.current)}
            disabled={item.stock === 0}
            whileTap={{ scale: 0.92 }}
            className={justAdded ? "added" : ""}
          >
            {item.stock === 0 ? "Sold out" : justAdded ? "Added ✓" : <>Add to Cart <ArrowRight size={15} /></>}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
