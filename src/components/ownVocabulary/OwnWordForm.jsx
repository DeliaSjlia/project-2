import { useId, useRef } from "react";
import Button from "../ui/Button.jsx";
import OwnWordFields from "./OwnWordFields.jsx";
import useUserWordForm from "../../hooks/useUserWordForm.js";
import useSystemMessages from "../../hooks/useSystemMessages.js";
import { addUserWord } from "../../services/userVocabularyService.js";
import styles from "./OwnVocabulary.module.css";

export default function OwnWordForm({ userId, targetLanguage }) {
  const { showMessage } = useSystemMessages();
  const { word, setField, error, invalidFields, saving, submit } = useUserWordForm(
    (newWord) => addUserWord(userId, { ...newWord, targetLanguage }),
    { clearAfterSave: true, onGeneralError: (text) => showMessage({ text, type: "error" }) },
  );
  const firstInput = useRef(null);
  const errorId = useId();

  async function handleSubmit(event) {
    // The form is empty after saving, so keep the text for the message.
    const savedText = word.sourceText.trim();
    if (!(await submit(event))) return;
    showMessage({ text: `„${savedText}“ wurde hinzugefügt.` });
    // Ready for the next word without reaching for the mouse.
    firstInput.current?.focus();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <OwnWordFields
        word={word}
        setField={setField}
        targetLanguage={targetLanguage}
        saving={saving}
        firstInputRef={firstInput}
        invalidFields={invalidFields}
        errorId={errorId}
      />
      {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
      <Button type="submit" loading={saving}>Hinzufügen</Button>
    </form>
  );
}
