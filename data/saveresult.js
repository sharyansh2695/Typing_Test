import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

const saveResult = useMutation(api.results.saveResult);

// When test ends:
await saveResult({
  studentId,
  paragraphId,
  symbols: totalTyped,
  seconds: secondsTaken,
  accuracy,
  wpm,
  text: userInput,
});
