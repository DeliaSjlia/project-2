import { useState } from "react";
import { addUserWord } from "../services/userVocabularyService.js";

const emptyWord = { sourceText: "", targetText: "", hiragana: "" };

function getSaveErrorMessage(error) {
  // Errors without a code come from the validation and are written for the user.
  if (!error.code) return error.message;
  console.error("Die Vokabel konnte nicht gespeichert werden:", error);
  return "Die Vokabel konnte nicht gespeichert werden. Bitte versuche es erneut.";
}

export default function useUserWordForm(userId, targetLanguage) {
  const [word, setWord] = useState(emptyWord);
  const [error, setError] = useState("");
  const [savedText, setSavedText] = useState("");
  const [saving, setSaving] = useState(false);

  function setField(field, value) {
    setWord((previous) => ({ ...previous, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return false;
    setError("");
    setSavedText("");

    // Offline, Firestore would wait for a connection and the form would never finish.
    if (!navigator.onLine) {
      setError("Du bist offline. Bitte versuche es mit Internetverbindung erneut.");
      return false;
    }

    setSaving(true);
    try {
      await addUserWord(userId, { ...word, targetLanguage });
      setSavedText(word.sourceText.trim());
      setWord(emptyWord);
      return true;
    } catch (saveError) {
      setError(getSaveErrorMessage(saveError));
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { word, setField, error, savedText, saving, submit };
}
