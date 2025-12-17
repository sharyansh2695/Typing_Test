import styled from "styled-components";
import { lightSecondaryColor, secondaryColor } from "../constants/color";

const Preview = (props) => {
  const text = props.text.split("");

  return (
    <MainDiv>
      {text.map((data, index) => {
        let color;
        let bgColor = "transparent";

        if (index < props.userInput.length) {
          if (data === props.userInput[index]) {
            color = "hsl(158, 100%, 50%)"; // Green for correct
          } else {
            color = "hsl(0,100%,50%)"; // Red for wrong
          }
        } else if (index === props.errorIndex) {
          // Highlight the specific error character
          color = "hsl(0,100%,70%)"; // Bright red for current error
          bgColor = "rgba(255, 0, 0, 0.2)"; // Light red background
        }

        return (
          <span
            className="textSize"
            key={index}
            style={{ color: color, backgroundColor: bgColor }}
          >
            {data}
          </span>
        );
      })}
    </MainDiv>
  );
};

export default Preview;

const MainDiv = styled.div`
  padding: 1.2rem;
  height: auto;
  width: 97%;
  background-color: ${secondaryColor};
  border-radius: 15px;
  box-shadow: 0 0 10px 1px rgba(129, 132, 225, 0.8);
  color: #ffff;

  @media (min-width: 768px) {
    height: 40vh;
  }

  .textSize {
    font-size: 1.2rem;
  }
`;
