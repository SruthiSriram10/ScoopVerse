
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Trophy,
  Star,
  RotateCcw,
  Gift,
  PartyPopper,
  Crown,
  MessageSquare
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { answerMystery, addRating, getLeaderboard, getRatings } from "../services/store.js";
import { useStore } from "../hooks.js";
import { Float, Reveal } from "../components/Motion.jsx";
import Confetti from "../components/Confetti.jsx";
import "../styles/MysteryScoop.css";

const mysteryFlavours = [
  {
    name: "Strawberry",
    emoji: "🍓",
    hint: "I am a sweet red fruit, loved in summer.",
    options: ["Strawberry", "Mango", "Vanilla", "Blueberry"]
  },
  {
    name: "Chocolate",
    emoji: "🍫",
    hint: "I am rich, brown and made for chocolate lovers.",
    options: ["Vanilla", "Chocolate", "Mango", "Butterscotch"]
  },
  {
    name: "Mango",
    emoji: "🥭",
    hint: "I am a tropical yellow fruit, known as the king of fruits.",
    options: ["Blueberry", "Strawberry", "Mango", "Chocolate"]
  },
  {
    name: "Vanilla",
    emoji: "🍦",
    hint: "I am a classic creamy flavour, often used in milkshakes.",
    options: ["Vanilla", "Chocolate", "Mango", "Strawberry"]
  },
  {
    name: "Blueberry",
    emoji: "🫐",
    hint: "I am a small blue-purple berry with a sweet and tangy taste.",
    options: ["Mango", "Blueberry", "Vanilla", "Chocolate"]
  },
  {
    name: "Butterscotch",
    emoji: "🍯",
    hint: "I have a buttery caramel-like taste and a crunchy twist.",
    options: ["Strawberry", "Vanilla", "Butterscotch", "Blueberry"]
  }
];

function MysteryScoop() {
  const { user } = useAuth();
  const leaderboard = useStore(getLeaderboard);
  const reviews = useStore(getRatings);

  const [reviewFlavour, setReviewFlavour] = useState(mysteryFlavours[0].name);
  const [reviewStars, setReviewStars] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [burst, setBurst] = useState(0);

  const [questionIndex, setQuestionIndex] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);

  const currentQuestion =
    questionIndex === null ? null : mysteryFlavours[questionIndex];

  const isCorrect =
    currentQuestion && selectedAnswer === currentQuestion.name;

  const startGame = () => {
    setScore(0);
    setAttempts(0);
    setUsedQuestions([]);
    setSelectedAnswer("");
    setShowHint(false);
    setGameStarted(true);
    generateQuestion([]);
  };

  const generateQuestion = (used) => {
    const available = mysteryFlavours
      .map((_, index) => index)
      .filter((index) => !used.includes(index));

    const remaining = available.length > 0
      ? available
      : mysteryFlavours.map((_, index) => index);

    const randomIndex =
      remaining[Math.floor(Math.random() * remaining.length)];

    setQuestionIndex(randomIndex);
    setUsedQuestions([...used, randomIndex]);
    setSelectedAnswer("");
    setShowHint(false);
  };

  const checkAnswer = (answer) => {
    if (selectedAnswer || !currentQuestion) return;

    setSelectedAnswer(answer);
    setAttempts((previous) => previous + 1);

    if (answer === currentQuestion.name) {
      setScore((previous) => previous + 10);
      setBurst((previous) => previous + 1);
      // points are saved to the account so the leaderboard stays up to date
      answerMystery(user?.id, currentQuestion.name, answer).catch(() => {});
    }
  };

  const nextQuestion = () => {
    generateQuestion(usedQuestions);
  };

  const restartGame = () => {
    startGame();
  };

  return (
    <main className="mystery-page">

      <section className="mystery-hero">
        <div className="mystery-hero-content">
          <span className="mystery-eyebrow">
            <Sparkles size={16} /> THE ULTIMATE ICE CREAM CHALLENGE
          </span>

          <h1>
            Welcome to <span>MysteryScoop!</span>
          </h1>

          <p>
            Can you guess the secret flavour?
            Play, discover and earn sweet rewards!
          </p>
        </div>
      </section>

      <section className="mystery-container">

        <div className="mystery-stats">
          <div className="mystery-stat-card">
            <Star size={23} />
            <div>
              <strong>{user ? user.points : score}</strong>
              <span>{user ? "Your Account Points" : "Points This Game"}</span>
            </div>
          </div>

          <div className="mystery-stat-card">
            <Trophy size={23} />
            <div>
              <strong>{attempts}</strong>
              <span>Questions Played</span>
            </div>
          </div>

          <div className="mystery-stat-card">
            <Gift size={23} />
            <div>
              <strong>{Math.floor((user ? user.points : score) / 30)}</strong>
              <span>Rewards Earned</span>
            </div>
          </div>
        </div>

        <div className="mystery-game-card">

          {!gameStarted ? (
            <div className="game-start">
              <Float className="mystery-big-emoji" amount={14}>🎁</Float>

              <span className="mystery-label">
                READY FOR A SURPRISE?
              </span>

              <h2>Unlock the Mystery!</h2>

              <p>
                A secret ice cream flavour is waiting for you.
                Read the hint, choose the correct answer and
                earn 10 points for every correct guess.
              </p>

              <div className="game-rules">
                <div>🍦 6 Mystery Flavours</div>
                <div>⭐ 10 Points Per Correct Answer</div>
                <div>💡 Helpful Hints</div>
              </div>

              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="mystery-primary-btn"
                onClick={startGame}
              >
                <Sparkles size={18} />
                Start Challenge
              </motion.button>

              {!user && (
                <p className="mystery-login-note">
                  <Link to="/login">Log in</Link> to save your points and join the leaderboard.
                </p>
              )}
            </div>
          ) : (
            <div className="game-content">

              <div className="game-top">
                <span>FLAVOUR CHALLENGE</span>
                <span>
                  Question {attempts + (selectedAnswer ? 0 : 1)}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${questionIndex}-${!!selectedAnswer}`}
                  className="mystery-question-emoji"
                  initial={{ scale: 0.3, rotate: -25, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.3, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14 }}
                >
                  {selectedAnswer
                    ? currentQuestion.emoji
                    : "❓"}
                </motion.div>
              </AnimatePresence>

              <h2>Can you guess this flavour?</h2>

              <p className="question-description">
                Something delicious is hiding here.
                Choose the correct flavour!
              </p>

              <div className="hint-box">
                <p>
                  <strong>💡 Hint:</strong>{" "}
                  {showHint
                    ? currentQuestion.hint
                    : "Need a clue? Reveal the hint!"}
                </p>

                <button
                  onClick={() => setShowHint(true)}
                  disabled={showHint || !!selectedAnswer}
                >
                  {showHint ? "Hint Revealed" : "Show Hint"}
                </button>
              </div>

              <div className="answer-options">
                {currentQuestion.options.map((option) => {
                  let className = "answer-option";

                  if (selectedAnswer === option) {
                    className +=
                      option === currentQuestion.name
                        ? " correct"
                        : " incorrect";
                  } else if (
                    selectedAnswer &&
                    option === currentQuestion.name
                  ) {
                    className += " correct";
                  }

                  return (
                    <button
                      key={option}
                      className={className}
                      onClick={() => checkAnswer(option)}
                      disabled={!!selectedAnswer}
                    >
                      {option}
                      {selectedAnswer === option &&
                        (isCorrect ? " ✓" : " ✕")}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer && (
                <motion.div
                  className={`answer-feedback ${isCorrect ? "success" : "failure"}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {isCorrect && <Confetti burstKey={burst} />}
                  {isCorrect ? (
                    <>
                      <PartyPopper size={24} />
                      <h3>Excellent! You got it right!</h3>
                      <p>Congratulations! You earned 10 points.</p>
                    </>
                  ) : (
                    <>
                      <span>💗</span>
                      <h3>Nice try!</h3>
                      <p>
                        The correct answer was {currentQuestion.name}.
                        Better luck next time!
                      </p>
                    </>
                  )}

                  <button
                    className="mystery-primary-btn"
                    onClick={nextQuestion}
                  >
                    Next Mystery <Sparkles size={17} />
                  </button>
                </motion.div>
              )}

            </div>
          )}

          <div className="game-footer">
            <span>Made with 💗 by ScoopVerse</span>

            {gameStarted && (
              <button onClick={restartGame}>
                <RotateCcw size={15} /> Restart Game
              </button>
            )}
          </div>

        </div>

        <Reveal>
        <section className="community-section">

          <div className="community-card">
            <h2><MessageSquare size={20} /> Rate a Flavour</h2>
            <p>Earn 5 bonus points for every review you share.</p>

            <label>
              Flavour
              <select value={reviewFlavour} onChange={(e) => setReviewFlavour(e.target.value)}>
                {mysteryFlavours.map((f) => (
                  <option key={f.name} value={f.name}>{f.emoji} {f.name}</option>
                ))}
              </select>
            </label>

            <div className="star-picker" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <motion.button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={reviewStars === n}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  whileTap={{ scale: 1.4 }}
                  whileHover={{ scale: 1.15 }}
                  className={n <= reviewStars ? "on" : ""}
                  onClick={() => {
                    setReviewStars(n);
                    setReviewMessage("");
                  }}
                >
                  <Star size={28} fill={n <= reviewStars ? "currentColor" : "none"} />
                </motion.button>
              ))}
            </div>

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="What did you think? (optional)"
              rows={3}
              maxLength={200}
            />

            <button
              type="button"
              className="mystery-primary-btn"
              onClick={async () => {
                if (!user) {
                  setReviewMessage("Please log in to post a review.");
                  return;
                }
                if (reviewStars === 0) {
                  setReviewMessage("Choose a star rating first.");
                  return;
                }
                try {
                  await addRating(user.id, { flavourName: reviewFlavour, rating: reviewStars, review: reviewText });
                } catch (err) {
                  setReviewMessage(err.message);
                  return;
                }
                setReviewStars(0);
                setReviewText("");
                setBurst((b) => b + 1);
                setReviewMessage("Thanks for your review! +5 points 🎉");
              }}
            >
              Post Review
            </button>

            {reviewMessage && <p className="review-message" role="status">{reviewMessage}</p>}

            <div className="review-list">
              {reviews.length === 0 && <p>No reviews yet. Be the first!</p>}
              {reviews.slice(0, 4).map((r) => (
                <div className="review-item" key={r.id}>
                  <strong>{r.userName}</strong> rated <em>{r.flavourName}</em>{" "}
                  <span className="review-stars">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                  {r.review && <p>{r.review}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="community-card">
            <h2><Trophy size={20} /> Leaderboard</h2>
            <p>The sweetest scoopers in ScoopVerse.</p>

            <ol className="leaderboard">
              {leaderboard.map((player, index) => (
                <motion.li
                  key={player.id}
                  layout
                  className={user?.id === player.id ? "me" : ""}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                >
                  <span className="rank">
                    {index === 0 ? <Crown size={18} /> : index + 1}
                  </span>
                  <span className="player">{player.name}{user?.id === player.id && " (you)"}</span>
                  <strong>{player.points} pts</strong>
                </motion.li>
              ))}
            </ol>
          </div>

        </section>
        </Reveal>

        <section className="reward-section">
          <div className="reward-heading">
            <span>YOUR SWEET REWARDS</span>
            <h2>Every Guess Counts!</h2>
            <p>Collect points and unlock rewards.</p>
          </div>

          <div className="reward-grid">
            <div className="reward-card">
              <span>🍓</span>
              <h3>Sweet Starter</h3>
              <p>Reach 30 points</p>
              <strong>{(user ? user.points : score) >= 30 ? "Unlocked ✓" : "30 Points"}</strong>
            </div>

            <div className="reward-card">
              <span>🍫</span>
              <h3>Choco Champion</h3>
              <p>Reach 60 points</p>
              <strong>{(user ? user.points : score) >= 60 ? "Unlocked ✓" : "60 Points"}</strong>
            </div>

            <div className="reward-card">
              <span>👑</span>
              <h3>Scoop Superstar</h3>
              <p>Reach 100 points</p>
              <strong>{(user ? user.points : score) >= 100 ? "Unlocked ✓" : "100 Points"}</strong>
            </div>
          </div>
        </section>

      </section>
    </main>
  );
}

export default MysteryScoop;
