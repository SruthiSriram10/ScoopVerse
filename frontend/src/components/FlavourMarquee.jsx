import { getFlavours } from "../services/store.js";
import { useStore } from "../hooks.js";

// An endlessly scrolling strip of every flavour. Pauses on hover.
export default function FlavourMarquee() {
  const flavours = useStore(getFlavours);
  const row = [...flavours, ...flavours];

  return (
    <div className="marquee" aria-label="Our flavours">
      <div className="marquee-track">
        {row.map((f, i) => (
          <span className="marquee-item" key={`${f.id}-${i}`} aria-hidden={i >= flavours.length}>
            <img src={f.image} alt="" />
            {f.name}
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}
