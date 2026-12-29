import { useCallback, useEffect, useRef } from "react";
import useSystemMessages from "./useSystemMessages.js";
import { saveExerciseCompletion } from "../services/exerciseCompletionService.js";
import { getCompletionData } from "../utils/exerciseCompletion.js";

function saveErrorMessage(error) {
  if (error.code === "permission-denied") {
    return "Keine Speicherberechtigung. Bitte veröffentlicht die aktualisierten Firestore-Regeln.";
  }
  if (error.code === "unavailable") {
    return "Firestore ist nicht erreichbar. Bitte versuche es mit Internetverbindung erneut.";
  }
  return error.message || "Der Übungsabschluss konnte nicht gespeichert werden.";
}

// Saves finished rounds and tells the result in a system message. A failed save stays as
// an error with a button to try again, one message per round.
export default function useCompletionSaver(userId) {
  const { showMessage, dismissMessage } = useSystemMessages();
  const inFlight = useRef(new Set());
  // The ids of the error messages shown for the signed-in user.
  const errorIds = useRef(new Set());
  const currentUserId = useRef(userId);

  // Errors of a user who signed out are of no use to the next one, and their retry would
  // be refused anyway.
  useEffect(() => {
    currentUserId.current = userId;
    const shownErrors = errorIds.current;
    return () => {
      shownErrors.forEach(dismissMessage);
      shownErrors.clear();
    };
  }, [userId, dismissMessage]);

  const persist = useCallback(async function save(ownerId, summary) {
    const key = `${ownerId}:${summary.completionId}`;
    const errorId = `completion-error:${key}`;
    if (inFlight.current.has(key)) return;
    inFlight.current.add(key);
    try {
      await saveExerciseCompletion(ownerId, summary);
      dismissMessage(errorId);
      errorIds.current.delete(errorId);
      showMessage({ id: "completion-saved", text: "Deine Übung ist gespeichert." });
    } catch (error) {
      if (currentUserId.current !== ownerId) return;
      errorIds.current.add(errorId);
      showMessage({
        id: errorId,
        type: "error",
        text: `Deine Übung wurde nicht gespeichert. ${saveErrorMessage(error)}`,
        action: {
          label: "Nochmals speichern",
          onClick: () => {
            if (currentUserId.current === ownerId) void save(ownerId, summary);
          },
        },
      });
    } finally {
      inFlight.current.delete(key);
    }
  }, [showMessage, dismissMessage]);

  const onRoundComplete = useCallback((summary) => {
    // Guest practice is allowed, but is not silently assigned to a later login.
    if (!userId) return;
    const data = { ...getCompletionData(summary), completionId: summary.completionId };
    void persist(userId, data);
  }, [userId, persist]);

  return { onRoundComplete };
}
