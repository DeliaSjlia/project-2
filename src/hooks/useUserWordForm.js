import { useState } from "react";

export const emptyWord = { sourceText: "", targetText: "", hiragana: "" };

function getSaveErrorMessage(error) {
  // Errors without a code come from the validation and are written for the user.
  if (!error.code) return error.message;
  if (error.code === "not-found") return "Diese Vokabel gibt es nicht mehr. Vielleicht wurde sie gelöscht.";
  console.error("Die Vokabel konnte nicht gespeichert werden:", error);
  return "Die Vokabel konnte nicht gespeichert werden. Bitte versuche es erneut.";
}

// State of a form for one word, for adding and for editing. save(word) stores the word
// and throws if that fails. With clearAfterSave the form starts over for the next word.
export default function useUserWordForm(save, { initialWord = emptyWord, clearAfterSave = false } = {}) {
  const [word, setWord] = useState(initialWord);
  const [error, setError] = useState("");
  // The inputs the error is about; empty for errors such as a lost connection.
  const [invalidFields, setInvalidFields] = useState([]);
  const [savedText, setSavedText] = useState("");
  const [saving, setSaving] = useState(false);

  function setField(field, value) {
    setWord((previous) => ({ ...previous, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return false;
    setError("");
    setInvalidFields([]);
    setSavedText("");

    // Offline, Firestore would wait for a connection and the form would never finish.
    if (!navigator.onLine) {
      setError("Du bist offline. Bitte versuche es mit Internetverbindung erneut.");
      return false;
    }

    setSaving(true);
    try {
      await save(word);
      setSavedText(word.sourceText.trim());
      if (clearAfterSave) setWord(emptyWord);
      return true;
    } catch (saveError) {
      setError(getSaveErrorMessage(saveError));
      setInvalidFields(saveError.fields ?? []);
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { word, setField, error, invalidFields, savedText, saving, submit };
}
