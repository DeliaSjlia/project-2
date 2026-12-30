import { useId, useRef } from "react";
import Button from "../ui/Button.jsx";
import Dialog from "../ui/Dialog.jsx";
import OwnWordFields from "./OwnWordFields.jsx";
import useUserWordForm from "../../hooks/useUserWordForm.js";
import { updateUserWord } from "../../services/userVocabularyService.js";
import styles from "./OwnVocabulary.module.css";

// Saving, Abbrechen and Escape close the dialog; onClose is called after every close.
// onSaved receives the saved German text, for announcing the save outside the dialog.
export default function OwnWordEditDialog({ userId, word, targetLanguage, onSaved, onClose }) {
  const dialog = useRef(null);
  const firstInput = useRef(null);
  const formId = useId();
  const errorId = useId();
  const { word: fields, setField, error, invalidFields, saving, submit } = useUserWordForm(
    (edited) => updateUserWord(userId, word.id, { ...edited, targetLanguage }),
    { initialWord: { sourceText: word.sourceText, targetText: word.targetText, hiragana: word.hiragana ?? "" } },
  );

  async function handleSubmit(event) {
    if (!(await submit(event))) return;
    onSaved?.(fields.sourceText.trim());
    dialog.current?.close();
  }

  return (
    <Dialog
      ref={dialog}
      title="Vokabel bearbeiten"
      busy={saving}
      initialFocusRef={firstInput}
      onClose={onClose}
      actions={(
        <>
          <Button variant="ghost" disabled={saving} onClick={() => dialog.current?.close()}>Abbrechen</Button>
          {/* Outside the form, so linked by its id; Enter in a field still submits. */}
          <Button type="submit" form={formId} loading={saving}>Speichern</Button>
        </>
      )}
    >
      <form id={formId} className={styles.form} onSubmit={handleSubmit}>
        <OwnWordFields
          word={fields}
          setField={setField}
          targetLanguage={targetLanguage}
          saving={saving}
          firstInputRef={firstInput}
          invalidFields={invalidFields}
          errorId={errorId}
        />
        {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
      </form>
    </Dialog>
  );
}
