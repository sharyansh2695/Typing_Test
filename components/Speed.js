import { useRef, useEffect, useState } from "react";
import styled from "styled-components";
import { headingAnimationColor, primaryColor } from "../constants/color";

const Speed = (props) => {
  const elementRef = useRef(null);
  const [cnt, setCnt] = useState(0); // count seconds elapsed

  // Track how many seconds have passed
  useEffect(() => {
    if (props.countDown > 0 && !props.isFinished) {
      const timer = setInterval(() => {
        setCnt((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [props.countDown, props.isFinished]);

  // Auto-trigger callback when timer finishes
  useEffect(() => {
    if (props.countDown === 0 || props.isFinished) {
      elementRef.current?.click();
    }
  }, [props.countDown, props.isFinished]);

  // Calculate WPM using elapsed time (cnt)
  const wpm = cnt > 0 ? (props.symbols * 60) / (5 * cnt) : 0;

  return (
    <Div isSpeed={wpm >= 50}>
      <h3
        ref={elementRef}
        onClick={() => props.typingCardCallback(Math.round(wpm))}
      >
        {Math.round(wpm)} wpm
      </h3>
    </Div>
  );
};

export default Speed;

const Div = styled.div`
  color: ${({ isSpeed }) => (isSpeed ? headingAnimationColor : primaryColor)};
  h3 {
    line-height: 0.2rem;
  }
`;
