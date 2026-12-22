import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal, Float } from "../components/Motion.jsx";
import "../styles/Discover.css";

const timeline = [
  { when: "c. 400 BC", where: "Persia", icon: "🏺", title: "Ice houses & frozen desserts",
    text: "Persians built yakhchāls, domed ice houses that stored ice through summer. Chilled treats such as faloodeh, frozen noodles in rose water, are among the earliest frozen desserts." },
  { when: "c. 200 BC", where: "China", icon: "🍚", title: "Frozen milk and rice",
    text: "Early accounts describe a mixture of milk, rice and spices packed in snow. These are often called the ancestor of today's ice cream." },
  { when: "1500s", where: "India", icon: "🥭", title: "Kulfi in royal kitchens",
    text: "Mughal-era cooks are credited with kulfi: milk simmered down until thick, flavoured with cardamom, saffron and pistachio, then frozen in sealed moulds." },
  { when: "1686", where: "Paris", icon: "☕", title: "Ice cream for everyone",
    text: "Café Procope in Paris began serving flavoured frozen desserts to the public, taking ice cream out of palaces and into cafés." },
  { when: "1777", where: "New York", icon: "🏙️", title: "First ice cream parlours",
    text: "Ice cream was advertised for sale in New York, and parlours soon spread across American cities." },
  { when: "1843", where: "USA", icon: "🔧", title: "The hand-cranked freezer",
    text: "Nancy Johnson patented a hand-cranked freezer. Turning a paddle inside an ice-and-salt bucket made smooth ice cream possible at home." },
  { when: "1851", where: "Baltimore", icon: "🏭", title: "The first ice cream factory",
    text: "Jacob Fussell opened the first large commercial ice cream factory, which made ice cream cheap enough for ordinary families." },
  { when: "1904", where: "St. Louis", icon: "🍦", title: "The cone goes famous",
    text: "Ice cream in a waffle cone became a hit at the St. Louis World's Fair. Who invented it is still argued over, but the cone stuck." },
  { when: "1930s", where: "USA", icon: "🌀", title: "Soft serve arrives",
    text: "Machines that mixed in extra air and served the ice cream soft and fresh gave us the swirl, and whole chains grew around it." },
  { when: "Today", where: "Everywhere", icon: "✨", title: "Craft, vegan & custom",
    text: "From nitrogen-frozen scoops to dairy-free bases and made-to-order creations, ice cream keeps reinventing itself, just like ScoopLab." },
];

const types = [
  { id: "ice", name: "Ice cream", emoji: "🍨", made: "Cream, milk, sugar, churned with air", fat: "10–20% milk fat", feel: "Rich, creamy, fluffy", fact: "Many places set a legal minimum milk fat, about 10% in the US, for a product to be sold as ice cream.", flavours: ["Strawberry Bliss", "Vanilla Dream", "Chocolate Heaven"] },
  { id: "gelato", name: "Gelato", emoji: "🍧", made: "More milk than cream, churned slowly", fat: "4–9% milk fat", feel: "Dense, silky, intense flavour", fact: "Less air and a slightly warmer serving temperature let the flavour hit harder.", flavours: ["Pistachio Delight", "Coffee Mocha"] },
  { id: "kulfi", name: "Kulfi", emoji: "🥛", made: "Milk reduced for hours, set in moulds, not churned", fat: "Rich, from reduced milk", feel: "Dense, chewy, melts slowly", fact: "No churning means almost no air, so kulfi is heavier than it looks and melts slowly.", flavours: ["Kesar Pista Kulfi"] },
  { id: "sorbet", name: "Sorbet", emoji: "🍓", made: "Fruit, sugar and water, no dairy", fat: "Dairy free", feel: "Light, icy, refreshing", fact: "A little sugar keeps sorbet scoopable. Too little and it freezes into a solid block.", flavours: ["Mango Magic", "Black Currant"] },
  { id: "soft", name: "Soft serve", emoji: "🍦", made: "Ice cream mix with extra air, dispensed fresh", fat: "3–6% milk fat", feel: "Light, smooth, mild", fact: "It is served at about −5 °C, much warmer than scooped ice cream at around −14 °C.", flavours: ["Butterscotch Crunch"] },
];

const science = [
  { icon: "🧊", title: "Salt makes it colder", text: "Salt lowers the melting point of ice, so an ice-and-salt bath gets colder than 0 °C. That extra cold is how old hand-cranked freezers froze the mix." },
  { icon: "🌬️", title: "Air is an ingredient", text: "Churning whips in air, called overrun. More air means lighter and fluffier but less rich. Premium ice cream usually has less." },
  { icon: "🔬", title: "Tiny crystals, smooth scoops", text: "Fast freezing while stirring keeps ice crystals tiny. Big crystals make ice cream gritty, which is why melted and refrozen ice cream feels icy." },
  { icon: "🧠", title: "The brain freeze", text: "Cold on the roof of your mouth makes blood vessels there tighten and then widen quickly. This causes a short, sharp headache. Eat slowly to avoid it." },
];

const facts = [
  { q: "Vanilla is the plain flavour", a: "Vanilla is one of the most labour-intensive crops. Each orchid flower is pollinated by hand, and vanilla is often called the second most expensive spice after saffron.", fact: true },
  { q: "Ice cream should be kept in the door of the freezer", a: "Myth. The door warms every time it opens. Keep the tub at the back, at about −18 °C, to avoid melt and refreeze cycles.", fact: false },
  { q: "Ice cream cools you down on a hot day", a: "Partly myth. The cold feels refreshing, but sugar and fat take energy to digest, so the effect is small and short.", fact: false },
  { q: "Kulfi is not churned", a: "Fact. Kulfi is made by reducing milk and freezing it still in moulds, which gives its dense, chewy texture.", fact: true },
  { q: "Freezing doesn't kill all bacteria", a: "Fact. Freezing slows bacteria but does not kill them, so keep dairy desserts cold and don't refreeze anything that fully melted.", fact: true },
];

const quiz = [
  { q: "Which dessert is made without churning?", o: ["Gelato", "Kulfi", "Soft serve"], c: 1 },
  { q: "What does salt do in an ice bucket?", o: ["Makes ice colder", "Adds flavour", "Slows melting"], c: 0 },
  { q: "Which is dairy free?", o: ["Sorbet", "Gelato", "Ice cream"], c: 0 },
  { q: "Where did Mughal-era cooks make kulfi?", o: ["Italy", "India", "France"], c: 1 },
];

function TypeExplorer() {
  const [id, setId] = useState("ice");
  const t = types.find((x) => x.id === id);
  return (
    <div className="dx-types">
      <div className="dx-tabs" role="tablist">
        {types.map((x) => (
          <button key={x.id} role="tab" aria-selected={id === x.id}
            className={id === x.id ? "on" : ""} onClick={() => setId(x.id)}>
            <span>{x.emoji}</span> {x.name}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={t.id} className="dx-type-card"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}>
          <div className="dx-type-emoji">{t.emoji}</div>
          <div>
            <h3>{t.name}</h3>
            <dl>
              <div><dt>Made with</dt><dd>{t.made}</dd></div>
              <div><dt>Fat</dt><dd>{t.fat}</dd></div>
              <div><dt>Feels</dt><dd>{t.feel}</dd></div>
            </dl>
            <p className="dx-did">💡 {t.fact}</p>
            <p className="dx-try">Try it in our shop: {t.flavours.map((f) => <Link key={f} to="/menu">{f}</Link>)}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function FactCard({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <button className={`dx-fact ${open ? "open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open}>
      <span className="dx-fact-q">{item.q}</span>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.span key="a" className="dx-fact-a" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <b className={item.fact ? "yes" : "no"}>{item.fact ? "✅ Fact" : "❌ Myth"}</b> {item.a}
          </motion.span>
        ) : (
          <span className="dx-tap">Tap: myth or fact?</span>
        )}
      </AnimatePresence>
    </button>
  );
}

function MiniQuiz() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const done = i >= quiz.length;
  const cur = quiz[i];

  const pick = (n) => {
    if (picked !== null) return;
    setPicked(n);
    if (n === cur.c) setScore((s) => s + 1);
  };
  const next = () => { setPicked(null); setI((x) => x + 1); };
  const restart = () => { setI(0); setScore(0); setPicked(null); };

  return (
    <div className="dx-quiz">
      {done ? (
        <div className="dx-quiz-done">
          <div className="dx-big">{score === quiz.length ? "🏆" : "🍦"}</div>
          <h3>You scored {score} / {quiz.length}</h3>
          <p>{score === quiz.length ? "A true ice cream expert!" : "Nice work. Read the history above and try again."}</p>
          <button className="dx-btn" onClick={restart}>Play again</button>
        </div>
      ) : (
        <>
          <span className="dx-q-count">Question {i + 1} of {quiz.length}</span>
          <h3>{cur.q}</h3>
          <div className="dx-opts">
            {cur.o.map((o, n) => (
              <button key={o} onClick={() => pick(n)}
                className={picked === null ? "" : n === cur.c ? "right" : n === picked ? "wrong" : "dim"}>
                {o}
              </button>
            ))}
          </div>
          {picked !== null && <button className="dx-btn" onClick={next}>{i + 1 === quiz.length ? "See score" : "Next"}</button>}
        </>
      )}
    </div>
  );
}

function Discover() {
  return (
    <main className="dx-page">
      <section className="dx-hero">
        <Float className="dx-hero-emoji" amount={10}>🍦</Float>
        <span className="dx-kicker">ICE CREAM WORLD</span>
        <h1>The story of <em>ice cream</em></h1>
        <p>From Persian ice houses to your favourite scoop: where ice cream came from, how it's made and what makes each kind different.</p>
        <nav className="dx-jump" aria-label="On this page">
          <a href="#history">History</a><a href="#types">Types</a><a href="#science">Science</a><a href="#myths">Myths</a><a href="#quiz">Quiz</a>
        </nav>
      </section>

      <section id="history" className="dx-section">
        <Reveal><h2>A short <em>history</em></h2><p className="dx-sub">More than two thousand years of cold, sweet ideas.</p></Reveal>
        <ol className="dx-timeline">
          {timeline.map((t, n) => (
            <Reveal as="li" key={t.title} className={`dx-step ${n % 2 ? "right" : ""}`} delay={0.04}>
              <div className="dx-dot">{t.icon}</div>
              <div className="dx-step-card">
                <span className="dx-when">{t.when} · {t.where}</span>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <p className="dx-note">Some origin stories, such as Marco Polo bringing ice cream to Italy, are popular legends that historians doubt, so we've left them out.</p>
      </section>

      <section id="types" className="dx-section alt">
        <Reveal><h2>Know your <em>frozen desserts</em></h2><p className="dx-sub">They look alike, but they aren't the same. Tap to compare.</p></Reveal>
        <TypeExplorer />
      </section>

      <section id="science" className="dx-section">
        <Reveal><h2>The <em>science</em> of a scoop</h2></Reveal>
        <div className="dx-grid">
          {science.map((s, n) => (
            <Reveal key={s.title} delay={n * 0.06} className="dx-sci">
              <span>{s.icon}</span><h3>{s.title}</h3><p>{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="dx-section alt">
        <Reveal><h2>Smart <em>storage tips</em></h2></Reveal>
        <div className="dx-tips">
          <div><b>❄️ −18 °C or colder</b><p>Set the freezer to −18 °C and keep the tub at the back.</p></div>
          <div><b>🥄 Dry, clean spoon</b><p>Wet or used spoons add water and bacteria to the tub.</p></div>
          <div><b>🧻 Press paper on top</b><p>Baking paper on the surface stops ice crystals forming.</p></div>
          <div><b>🥜 Check allergens</b><p>Nuts, milk and eggs are common. Ask us before you order.</p></div>
        </div>
      </section>

      <section id="myths" className="dx-section">
        <Reveal><h2>Myth or <em>fact?</em></h2></Reveal>
        <div className="dx-facts">{facts.map((f) => <FactCard key={f.q} item={f} />)}</div>
      </section>

      <section id="quiz" className="dx-section alt">
        <Reveal><h2>Test your <em>scoop smarts</em></h2></Reveal>
        <MiniQuiz />
      </section>

      <section className="dx-cta">
        <h2>Feeling hungry now?</h2>
        <p>Pick a classic or invent your own.</p>
        <div><Link to="/menu" className="dx-btn">See our flavours</Link><Link to="/scooplab" className="dx-btn ghost">Build in ScoopLab</Link></div>
      </section>
    </main>
  );
}

export default Discover;
