import { useCallback, useRef, useState } from "react";
import { getCompletionData } from "../utils/exerciseCompletion.js";

function saveErrorMessage(error) {
  if (error.code === "permission-denied") {
    return "Bitte melde dich erneut an und versuche es noch einmal.";
  }
  if (error.code === "unavailable") {
    return "Keine Verbindung. Bitte prüfe deine Internetverbindung und versuche es erneut.";
  }
  return "Dein Fortschritt konnte nicht gespeichert werden. Bitte versuche es erneut.";
}

export default function useCompletionSaveState(userId, saveCompletion) {
  const [attempts, setAttempts] = useState([]);
  const inFlight = useRef(new Set());

  const persist = useCallback(async (ownerId, summary, retrying = false) => {
    const key = `${ownerId}:${summary.completionId}`;
    if (inFlight.current.has(key)) return;
    inFlight.current.add(key);
    const update = (status, message = "") => setAttempts((previous) => [
      ...previous.filter((entry) => entry.key !== key),
      { key, userId: ownerId, summary, status, message, retrying },
    ]);
    update("saving");
    try {
      await saveCompletion(ownerId, summary);
      update("saved");
    } catch (error) {
      update("error", saveErrorMessage(error));
    } finally {
      inFlight.current.delete(key);
    }
  }, [saveCompletion]);

  const onRoundComplete = useCallback((summary) => {
    // Guest practice is allowed, but is not silently assigned to a later login.
    if (!userId) return;
    const data = { ...getCompletionData(summary), completionId: summary.completionId };
    void persist(userId, data);
  }, [userId, persist]);

  return {
    attempts: attempts.filter((entry) => entry.userId === userId),
    onRoundComplete,
    retry: (entry) => {
      if (entry.userId === userId) void persist(userId, entry.summary, true);
    },
  };
}
