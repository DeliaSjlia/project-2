import { useEffect, useId, useRef } from "react";
import Button from "../ui/Button.jsx";
import OwnWordFields from "./OwnWordFields.jsx";
import useUserWordForm from "../../hooks/useUserWordForm.js";
import { updateUserWord } from "../../services/userVocabularyService.js";
import styles from "./OwnVocabulary.module.css";

// Opens as a modal as soon as it is shown. Saving, Abbrechen and Escape close it, and the
// browser then returns the focus to the edit button. onClose is called after every close,
// so the list can remove the dialog.
export default function OwnWordEditDialog({ userId, word, targetLanguage, onClose }) {
  const dialog = useRef(null);
  const firstInput = useRef(null);
  const titleId = useId();
  const { word: fields, setField, error, saving, submit } = useUserWordForm(
    (edited) => updateUserWord(userId, word.id, { ...edited, targetLanguage }),
    { initialWord: { sourceText: word.sourceText, targetText: word.targetText, hiragana: word.hiragana ?? "" } },
  );

  useEffect(() => {
    // In development React runs effects twice; the dialog is already open the second time.
    if (!dialog.current.open) dialog.current.showModal();
    firstInput.current?.focus();
  }, []);

  async function handleSubmit(event) {
    if (await submit(event)) dialog.current?.close();
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      // Escape must not hide a save that is still running.
      onCancel={(event) => { if (saving) event.preventDefault(); }}
    >
      <h3 id={titleId}>Vokabel bearbeiten</h3>
      <form className={styles.form} onSubmit={handleSubmit}>
        <OwnWordFields
          word={fields}
          setField={setField}
          targetLanguage={targetLanguage}
          saving={saving}
          firstInputRef={firstInput}
        />
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.dialogActions}>
          <Button variant="ghost" disabled={saving} onClick={() => dialog.current?.close()}>Abbrechen</Button>
          <Button type="submit" loading={saving}>Speichern</Button>
        </div>
      </form>
    </dialog>
  );
}
