import React, { useEffect, useMemo, useState } from "react";
import "./index.css";
import { cards } from "./cards";

const TURN_SECONDS = 60;

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [teamA, setTeamA] = useState(0);
  const [teamB, setTeamB] = useState(0);
  const [activeTeam, setActiveTeam] = useState("A");
  const [timeLeft, setTimeLeft] = useState(TURN_SECONDS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [deck, setDeck] = useState(() => shuffle(cards));
  const [currentCard, setCurrentCard] = useState(() => shuffle(cards)[0]);
  const [roundSummary, setRoundSummary] = useState({
    correct: 0,
    pass: 0,
    tabu: 0,
  });

  useEffect(() => {
    if (!isPlaying) return;

    if (timeLeft <= 0) {
      setIsPlaying(false);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  useEffect(() => {
    if (deck.length === 0) {
      const reshuffled = shuffle(cards);
      setDeck(reshuffled);
      setCurrentCard(reshuffled[0]);
    }
  }, [deck]);

  const scoreText = useMemo(
    () => `Takım A: ${teamA} | Takım B: ${teamB}`,
    [teamA, teamB]
  );

  const getNextCard = () => {
    setDeck((prevDeck) => {
      const nextDeck = prevDeck.slice(1);
      if (nextDeck.length > 0) {
        setCurrentCard(nextDeck[0]);
        return nextDeck;
      }
      const reshuffled = shuffle(cards);
      setCurrentCard(reshuffled[0]);
      return reshuffled;
    });
  };

  const updateActiveTeamScore = (amount) => {
    if (activeTeam === "A") {
      setTeamA((prev) => Math.max(0, prev + amount));
    } else {
      setTeamB((prev) => Math.max(0, prev + amount));
    }
  };

  const handleCorrect = () => {
    if (!isPlaying) return;
    updateActiveTeamScore(1);
    setRoundSummary((prev) => ({
      ...prev,
      correct: prev.correct + 1,
    }));
    getNextCard();
  };

  const handlePass = () => {
    if (!isPlaying) return;
    setRoundSummary((prev) => ({
      ...prev,
      pass: prev.pass + 1,
    }));
    getNextCard();
  };

  const handleTabu = () => {
    if (!isPlaying) return;
    updateActiveTeamScore(-1);
    setRoundSummary((prev) => ({
      ...prev,
      tabu: prev.tabu + 1,
    }));
    getNextCard();
  };

  const startTurn = () => {
    const freshDeck = shuffle(cards);
    setDeck(freshDeck);
    setCurrentCard(freshDeck[0]);
    setRoundSummary({ correct: 0, pass: 0, tabu: 0 });
    setTimeLeft(TURN_SECONDS);
    setIsPlaying(true);
  };

  const endTurn = () => {
    setIsPlaying(false);
    setActiveTeam((prev) => (prev === "A" ? "B" : "A"));
    setTimeLeft(TURN_SECONDS);
  };

  const resetGame = () => {
    const freshDeck = shuffle(cards);
    setTeamA(0);
    setTeamB(0);
    setActiveTeam("A");
    setTimeLeft(TURN_SECONDS);
    setIsPlaying(false);
    setDeck(freshDeck);
    setCurrentCard(freshDeck[0]);
    setRoundSummary({ correct: 0, pass: 0, tabu: 0 });
  };

  return (
    <div className="app">
      <div className="phone">
        <div className="topbar">
          <div>
            <div className="muted">Sıradaki takım</div>
            <div className="team-title">Takım {activeTeam}</div>
          </div>
          <div className="timer-box">
            <div className="muted">Süre</div>
            <div className="timer">{timeLeft}s</div>
          </div>
        </div>

        <div className="card">
          <div className="muted">Ana Kelime</div>
          <div className="word">{currentCard?.word}</div>

          <div className="muted forbidden-title">
            Yasaklı Kelimeler
          </div>
          <div className="forbidden-list">
            {currentCard?.forbidden.map((item) => (
              <div key={item} className="forbidden-item">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="buttons-row">
          <button className="btn btn-green" onClick={handleCorrect}>
            Doğru
          </button>
          <button className="btn btn-yellow" onClick={handlePass}>
            Pas
          </button>
          <button className="btn btn-red" onClick={handleTabu}>
            Tabu
          </button>
        </div>

        <div className="score-box">
          <div className="score-title">Skor</div>
          <div className="score-main">{scoreText}</div>
          <div className="summary-line">
            Bu tur doğru: {roundSummary.correct}
          </div>
          <div className="summary-line">
            Bu tur pas: {roundSummary.pass}
          </div>
          <div className="summary-line">
            Bu tur tabu: {roundSummary.tabu}
          </div>
        </div>

        <div className="buttons-row bottom-row">
          {!isPlaying ? (
            <button className="btn btn-blue wide" onClick={startTurn}>
              Turu Başlat
            </button>
          ) : (
            <button className="btn btn-purple wide" onClick={endTurn}>
              Turu Bitir
            </button>
          )}

          <button className="btn btn-dark wide" onClick={resetGame}>
            Sıfırla
          </button>
        </div>

        <div className="footer-note">
          Tur bitince sıradaki takım otomatik değişir. Başlatınca 60
          saniye saymaya başlar.
        </div>
      </div>
    </div>
  );
}