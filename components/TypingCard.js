import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import { useRouter } from "next/router";
import Preview from "./Preview";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  headingColor,
  lightSecondaryColor1,
  primaryColor,
  secondaryColor,
} from "../constants/color";
import Speed from "./Speed";

function TypingCard({ homepageCallback }) {
  const router = useRouter(); // ✅ Import router for redirect
  const paragraph = useQuery(api.paragraphs.getRandomParagraph);
  const timeSetting = useQuery(api.timeSettings.getTimeSetting);
  const saveResult = useMutation(api.results.saveResult);

  const [text, setText] = useState("");
  const [userInput, setUserInput] = useState("");
  const [sec, setSec] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [countDown, setCountDown] = useState(null);
  const [locked, setLocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [errorIndex, setErrorIndex] = useState(null);
  const [testInitiated, setTestInitiated] = useState(false);
  const intervalRef = useRef(null);
  const userInputRef = useRef("");
  const symbolsRef = useRef(0);
  const elapsedTimeRef = useRef(0); // ✅ Track actual elapsed seconds
  const hasSavedRef = useRef(false); // ✅ Prevent duplicate saves
  const errorsRef = useRef(0); // ✅ Track total errors made
  const mistakesRef = useRef(0); // ✅ Track total mistakes (corrections via backspace)

  // Load paragraph
  useEffect(() => {
    if (paragraph === undefined) return;
    if (paragraph === null) setText("");
    else {
      setText(paragraph.content || "");
      // Reset all states for new test
      setUserInput("");
      setSec(0);
      setStarted(false);
      setFinished(false);
      setCountDown(null);
      setLocked(false);
      setErrorMsg("");
      setErrorIndex(null);
      errorsRef.current = 0;
      setTestInitiated(false);
      userInputRef.current = "";
      symbolsRef.current = 0;
      elapsedTimeRef.current = 0;
      hasSavedRef.current = false;
      mistakesRef.current = 0; // ✅ Reset mistakes for new test
    }
  }, [paragraph]);

  // Load time setting
  useEffect(() => {
    if (timeSetting) {
      setCountDown(timeSetting.duration || 60);
    }
  }, [timeSetting]);

  // Start timer
  const startTimer = () => {
    if (!started && countDown !== null) {
      setStarted(true);
      elapsedTimeRef.current = 0; // ✅ Reset elapsed time
      intervalRef.current = setInterval(() => {
        elapsedTimeRef.current += 1; // ✅ Increment elapsed time
        setSec((s) => s + 1);
        setCountDown((c) => {
          if (c <= 1) {
            clearInterval(intervalRef.current);
            setFinished(true);
            handleSaveResult();
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
  };

  const startTest = () => {
    setTestInitiated(true);
    startTimer();
  };

  // Count correct characters
  const countCorrectSymbols = (typed, original) => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === original[i]) correct++;
    }
    return correct;
  };

  // Update symbolsRef whenever userInput changes (for real-time capture)
  useEffect(() => {
    const correctCount = countCorrectSymbols(userInput, text);
    symbolsRef.current = correctCount;
  }, [userInput, text]);

  const onUserInputChange = (e) => {
    const value = e.target.value;

    if (finished) return;

    // Allow backspace to correct errors
    if (locked && value.length < userInput.length) {
      errorsRef.current--; //  Decrement errors when correcting
      mistakesRef.current++; //  Increment mistakes on correction
      setLocked(false);
      setErrorMsg("");
      setErrorIndex(null);
      setUserInput(value);
      userInputRef.current = value;
      return;
    }

    if (locked) return;

    // Check for wrong character
    const currentIndex = value.length - 1;
    if (currentIndex >= 0 && value[currentIndex] !== text[currentIndex]) {
      errorsRef.current++; //  Increment errors on wrong char
      setLocked(true);
      setErrorMsg(" Wrong character! Press backspace to correct.");
      setErrorIndex(currentIndex);
      setUserInput(value);
      userInputRef.current = value;
      return;
    }

    setUserInput(value);
    userInputRef.current = value;
    setErrorMsg("");
    setErrorIndex(null);

    // Finished early
    if (value === text) {
      clearInterval(intervalRef.current);
      setFinished(true);
      handleSaveResult();
    }
  };

  const handleKeyDown = (e) => {
    if (finished) return;
    if (locked && e.key !== "Backspace") {
      e.preventDefault();
    }
  };

  // FINAL SAVE RESULT
  const handleSaveResult = async () => {
    if (hasSavedRef.current) return; //  Prevent duplicate saves
    hasSavedRef.current = true; //  Mark as saved

    try {
      const studentId = localStorage.getItem("studentId");
      const paragraphId = paragraph?._id;

      if (!studentId || !paragraphId) return;

      // Use refs to get real-time values (not stale state)
      const totalTyped = symbolsRef.current + mistakesRef.current;
      const correctTyped = symbolsRef.current;

      //  Use actual elapsed time (captured when user finishes or timer ends)
      const secondsTaken = elapsedTimeRef.current > 0 ? elapsedTimeRef.current : (timeSetting?.duration || 60);

      const accuracy = Math.round(
        (correctTyped / (totalTyped || 1)) * 100
      );

      const wpm = Math.round(
        (correctTyped * 60) / (5 * secondsTaken)
      );

      console.log(`✅ Saving: elapsed=${secondsTaken}s, correct=${correctTyped}, mistakes=${mistakesRef.current}, total=${totalTyped}, accuracy=${accuracy}%, wpm=${wpm}`);

      await saveResult({
        studentId,
        paragraphId,
        symbols: correctTyped,
        totalSymbols: text.length,
        seconds: secondsTaken,
        accuracy,
        wpm,
        text: userInputRef.current,
      });

      // ✅ Redirect to test-submitted page after saving
      router.replace("/test-submitted");

    } catch (err) {
      console.error("Failed to save result:", err);
    }
  };

  if (paragraph === undefined || timeSetting === undefined)
    return <p>Loading...</p>;
  if (paragraph === null) return <p>No paragraphs found.</p>;

  return (
    <CardContainer>
      <div className="inner">
        <CountDown isStarted={started} countDown={countDown}>
          <h2>{countDown}s</h2>
        </CountDown>

        <Preview text={text} userInput={userInput} errorIndex={errorIndex} />

        {!testInitiated && (
          <StartButton onClick={startTest}>Start Test</StartButton>
        )}

        <TextArea
          value={userInput}
          onChange={onUserInputChange}
          onKeyDown={handleKeyDown}
          placeholder={locked ? errorMsg : testInitiated ? "Start typing..." : "Click Start Test to begin"}
          readOnly={finished}
          disabled={!testInitiated}
        />

        <Content>
          <Speed
            countDown={countDown}
            typingCardCallback={(speed) => homepageCallback(speed)}
            sec={sec}
            symbols={userInput.length}
            isFinished={finished}
          />
        </Content>
      </div>
    </CardContainer>
  );
}

export default TypingCard;

/* ----------------------------- */
/* STYLED COMPONENTS — UNCHANGED */
/* ----------------------------- */

const CardContainer = styled.div`
  width: 100%;
  height: auto;
  border-radius: 1rem;
  background-color: #fff;
  overflow: hidden;
  box-shadow: 0 0 15px 2px hsl(258, 100%, 40%);
  @media (min-width: 986px) {
    width: 60vw;
  }
  .inner {
    padding: 30px;
    position: relative;
  }
`;

const CountDown = styled.div`
  height: 50px;
  width: 50px;
  border-radius: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${({ isStarted, countDown }) =>
    isStarted && countDown !== 0 ? primaryColor : lightSecondaryColor1};
  color: ${headingColor};
  font-size: 0.8rem;
  position: absolute;
  right: 10px;
  top: 10px;
  transition: all 0.5s ease-in-out;
  transform: ${({ isStarted, countDown }) =>
    isStarted && countDown !== 0 ? "scale(1.1)" : "scale(1)"};
`;

const StartButton = styled.button`
  background-color: ${primaryColor};
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  &:hover {
    background-color: ${secondaryColor};
  }
`;

const TextArea = styled.textarea`
  width: 97%;
  height: 10vh;
  border-radius: 15px;
  margin-top: 2rem;
  border: none;
  outline: none;
  box-shadow: 0 0 10px 2px rgba(0, 0, 0, 0.2);
  font-size: 1rem;
  padding: 10px 1rem;
  resize: none;
  line-height: 1.5rem;

  :focus {
    opacity: 0.9;
    background-color: ${secondaryColor};
    box-shadow: 0 0 10px 1px rgba(154, 129, 225, 0.8);
    color: #ffffff;
  }
`;

const Content = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding-top: 20px;
`;
