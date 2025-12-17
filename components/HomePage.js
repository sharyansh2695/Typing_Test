import React, { useState } from "react";
import TypingCard from "./TypingCard";

function HomePage() {
  // this receives the latest speed object from TypingCard
  const [result, setResult] = useState({
    wpm: 0,
    accuracy: 0,
    symbols: 0,
  });

  const handleTypingResult = (speed) => {
    // speed MUST contain:
    // { wpm, accuracy, symbols }

    if (!speed) return;

    setResult({
      wpm: speed.wpm || 0,
      accuracy: speed.accuracy || 0,
      symbols: speed.symbols || 0,
    });
  };

  return (
    <div>
      <TypingCard homepageCallback={handleTypingResult} />

      <div style={{ marginTop: "40px", fontSize: "20px" }}>
        <p><b>Symbols Typed:</b> {result.symbols}</p>
        <p><b>Accuracy:</b> {result.accuracy}%</p>
        <p><b>WPM:</b> {result.wpm}</p>
      </div>
    </div>
  );
}

export default HomePage;
