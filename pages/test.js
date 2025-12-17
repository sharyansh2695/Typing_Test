import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import styled from "styled-components";
import NavHeader from "../components/NavHeader";
import TypingCard from "../components/TypingCard";

export default function TestPage() {
  const router = useRouter();
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // ✅ Redirect to login if not authenticated
  useEffect(() => {
    const studentId = localStorage.getItem("studentId");
    if (!studentId) {
      router.replace("/login");
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  const homepageCallback = (speed) => {
    setCurrentSpeed(speed);
  };

  // Show loading state until auth check completes
  if (!isAuthorized) {
    return <div style={{ textAlign: "center", paddingTop: "50vh" }}>Loading...</div>;
  }

  return (
    <PageWrapper>
      <NavHeader currentSpeed={currentSpeed} />

      <MainContent>
        <Heading>Typing Test Website</Heading>
        <TypingCard homepageCallback={homepageCallback} />
      </MainContent>
    </PageWrapper>
  );
}

const PageWrapper = styled.div`
  width: 100%;
  min-height: 100vh;
justify-content: center;
align-items: center;
  display: flex;
  background: #392c91ff; 
  font-family: "Inter", sans-serif;
  color: #000; /* normal text color */
`;


const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 95%;
  max-width: 1200px;
  margin-top: 2rem;
  gap: 1.5rem;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.3);
`;

const Heading = styled.h1`
  font-size: 1.8rem;
  font-weight: 700;
  background: #e4e3ecff;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
  text-align: center;
`;

const Footer = styled.footer`
  margin-top: 2rem;
  font-size: 0.85rem;
  color: #ece2e2ff;
`;