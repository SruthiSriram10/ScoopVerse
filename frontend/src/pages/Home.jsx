
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Float, Reveal } from "../components/Motion.jsx";
import HeroArt from "../components/HeroArt.jsx";
import Wave from "../components/Wave.jsx";
import FlavourMarquee from "../components/FlavourMarquee.jsx";
import { useTilt } from "../hooks.js";
import { getFlavours } from "../services/store.js";
import { useStore } from "../hooks.js";

import "../styles/Home.css";

// A featured flavour card that tilts toward the pointer.
function FeaturedCard({ flavour, index }) {
  const tilt = useTilt(6);
  return (
    <motion.article
      className="flavour-card"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      whileHover={{ y: -8 }}
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
    >
      <div className="flavour-image">
        <img src={flavour.image} alt={flavour.name} />

        <span className="flavour-tag">{flavour.category}</span>

        <motion.button
          type="button"
          className="favourite-btn"
          aria-label={`Favourite ${flavour.name}`}
          whileTap={{ scale: 1.5, rotate: -12 }}
        >
          <Heart size={19} />
        </motion.button>
      </div>

      <div className="flavour-details">
        <h3>{flavour.name}</h3>
        <p>{flavour.description}</p>

        <div className="flavour-bottom">
          <strong>₹{flavour.price}</strong>
          <Link to="/menu">
            Explore <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function Home() {
  const featured = useStore(getFlavours).slice(0, 3);

  return (
    <main className="home">

      <section className="hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="eyebrow">
            <Sparkles size={16} /> A LITTLE SCOOP OF HAPPINESS
          </span>

          <h1>
            Life is better with a little <span>sweetness.</span>
          </h1>

          <p>
            Discover your favourite flavours, create your own
            combinations and make every scoop special.
          </p>

          <div className="hero-buttons">
            <Link to="/menu" className="primary-btn">
              Explore Flavours <ArrowRight size={18} />
            </Link>

            <Link to="/scooplab" className="secondary-btn">
              Create Your Scoop
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="hero-image"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <HeroArt />
          <img
            className="hero-gif"
            src="/images/dailyfina-dessert-25850_512.gif"
            alt=""
            aria-hidden="true"
          />
        </motion.div>
      </section>

      <div className="marquee-wrap">
        <Wave fill="#C85F88" />
        <FlavourMarquee />
      </div>

      <section className="benefits">
        {[
          ["🍨", "Freshly Made"],
          ["🍓", "Lovely Flavours"],
          ["💗", "Made For You"],
          ["✨", "Every Scoop Special"]
        ].map(([emoji, label], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.08 }}
          >
            {emoji} <p>{label}</p>
          </motion.div>
        ))}
      </section>

      <section className="featured-section">
        <div className="section-heading">
          <span className="eyebrow">OUR LITTLE WORLD OF FLAVOURS</span>
          <h2>Meet your new <span>favourites</span></h2>
          <p>Handpicked scoops to make your day sweeter.</p>
        </div>

        <div className="flavour-grid">
          {featured.map((flavour, i) => (
            <FeaturedCard key={flavour.name} flavour={flavour} index={i} />
          ))}
        </div>

        <div className="center-button">
          <Link to="/menu" className="outline-btn">
            View All Flavours <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="scooplab-section">
        <Reveal className="scooplab-image" y={0}>
          <img src="/images/scoopverse-ice-cream-creation.gif" alt="Animated ice cream being created" />
        </Reveal>

        <div className="scooplab-content">
          <span className="eyebrow">YOUR SCOOP, YOUR RULES</span>

          <h2>Become the <span>Master of Scoops!</span></h2>

          <p>
            Mix your favourite ice creams, add toppings and sauces,
            and create a combination that is uniquely yours.
          </p>

          <ul>
            <li>✓ Choose your favourite flavours</li>
            <li>✓ Add delicious toppings and sauces</li>
            <li>✓ Discover new combinations</li>
          </ul>

          <Link to="/scooplab" className="primary-btn">
            Start Creating <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mystery-section">
        <div className="mystery-content">
          <span className="eyebrow">READY FOR A SURPRISE?</span>

          <h2>Dare to try a <span>MysteryScoop?</span></h2>

          <p>
            Discover mystery flavours, take on fun challenges
            and earn points while exploring new tastes.
          </p>

          <Link to="/mysteryscoop" className="primary-btn">
            Discover the Mystery <Sparkles size={17} />
          </Link>
        </div>

        <Float className="mystery-emoji" amount={16}>🍦</Float>
      </section>

      <section className="bottom-cta">
        <h2>Happiness is just one scoop away!</h2>
        <p>Find your flavour. Create your moment. Love every scoop.</p>

        <Link to="/menu" className="primary-btn">
          Order Your Happiness <ArrowRight size={18} />
        </Link>
      </section>

    </main>
  );
}

export default Home;
