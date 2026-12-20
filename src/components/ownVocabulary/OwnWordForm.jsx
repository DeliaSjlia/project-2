import { useId, useRef } from "react";
import Button from "../ui/Button.jsx";
import OwnWordFields from "./OwnWordFields.jsx";
import useUserWordForm from "../../hooks/useUserWordForm.js";
import { addUserWord } from "../../services/userVocabularyService.js";
import styles from "./OwnVocabulary.module.css";

export default function OwnWordForm({ userId, targetLanguage }) {
  const { word, setField, error, invalidFields, savedText, saving, submit } = useUserWordForm(
    (newWord) => addUserWord(userId, { ...newWord, targetLanguage }),
    { clearAfterSave: true },
  );
  const firstInput = useRef(null);
  const errorId = useId();

  async function handleSubmit(event) {
    // Ready for the next word without reaching for the mouse.
    if (await submit(event)) firstInput.current?.focus();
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
      <p role="status">{savedText && `„${savedText}“ wurde hinzugefügt.`}</p>
    </form>
  );
}
