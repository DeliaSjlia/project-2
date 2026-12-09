import { useCallback, useEffect, useState } from "react";
import { loadExerciseContent } from "../services/exerciseContentService.js";

// Loads the exercise content of one language. Pass null to load nothing.
export default function useExerciseContent(language) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!language) return;
    let active = true;

    loadExerciseContent(language).then(
      (content) => { if (active) setResult({ language, attempt, content, error: null }); },
      (error) => {
        // The page shows a generic message; the cause is only visible here.
        console.error(`Übungen für "${language}" konnten nicht geladen werden:`, error);
        if (active) setResult({ language, attempt, content: null, error });
      },
    );

    return () => { active = false; };
  }, [language, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);
  const current = result?.language === language && result?.attempt === attempt ? result : null;

  return {
    content: current?.content ?? null,
    error: current?.error ?? null,
    isLoading: Boolean(language) && current === null,
    retry,
  };
}
