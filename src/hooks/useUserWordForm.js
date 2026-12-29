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
// Errors about inputs stay in the form. Other errors, such as a lost connection, go to
// onGeneralError when it is given (for a system message), otherwise into error as well.
export default function useUserWordForm(save, { initialWord = emptyWord, clearAfterSave = false, onGeneralError } = {}) {
  const [word, setWord] = useState(initialWord);
  const [error, setError] = useState("");
  // The inputs the error is about; empty for errors such as a lost connection.
  const [invalidFields, setInvalidFields] = useState([]);
  const [saving, setSaving] = useState(false);

  function showGeneralError(message) {
    if (onGeneralError) onGeneralError(message);
    else setError(message);
  }

  function setField(field, value) {
    setWord((previous) => ({ ...previous, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return false;
    setError("");
    setInvalidFields([]);

    // Offline, Firestore would wait for a connection and the form would never finish.
    if (!navigator.onLine) {
      showGeneralError("Du bist offline. Bitte versuche es mit Internetverbindung erneut.");
      return false;
    }

    setSaving(true);
    try {
      await save(word);
      if (clearAfterSave) setWord(emptyWord);
      return true;
    } catch (saveError) {
      const fields = saveError.fields ?? [];
      if (fields.length === 0) {
        showGeneralError(getSaveErrorMessage(saveError));
      } else {
        setError(getSaveErrorMessage(saveError));
        setInvalidFields(fields);
      }
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { word, setField, error, invalidFields, saving, submit };
}
