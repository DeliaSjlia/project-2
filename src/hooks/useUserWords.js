import { useCallback, useEffect, useState } from "react";
import { subscribeToUserWords } from "../services/userVocabularyService.js";

// The user's own words of one language, kept up to date while the component is shown.
export default function useUserWords(userId, language) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId || !language) return;
    let active = true;
    const update = (data) => { if (active) setResult({ userId, language, attempt, ...data }); };
    const unsubscribe = subscribeToUserWords(userId, language,
      (words) => update({ words, error: null }),
      (error) => {
        // The page shows a generic message; the cause is only visible here.
        console.error(`Eigene Vokabeln für "${language}" konnten nicht geladen werden:`, error);
        update({ words: null, error });
      },
    );
    return () => { active = false; unsubscribe(); };
  }, [userId, language, attempt]);

  // Firestore ends a subscription after an error, so a retry starts a new one.
  const retry = useCallback(() => setAttempt((current) => current + 1), []);
  const current = result?.userId === userId && result?.language === language && result?.attempt === attempt
    ? result
    : null;

  return {
    words: current?.words ?? null,
    error: current?.error ?? null,
    retry,
  };
}
