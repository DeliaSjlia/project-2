import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";
import useUserWords from "../../hooks/useUserWords.js";
import { deleteUserWord } from "../../services/userVocabularyService.js";
import { getLanguage } from "../../data/languages.js";
import styles from "./OwnVocabulary.module.css";

// A checkbox in a table cell: the column or row says what it selects, so the label is only for screen readers.
function SelectBox({ label, indeterminate = false, ...inputProps }) {
  const input = useRef(null);

  // indeterminate exists only as a DOM property, not as an attribute.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={`c-form-control c-form-control--checkbox ${styles.selectBox}`}>
      <span className="c-form-control__control">
        <input ref={input} type="checkbox" className="c-form-control__input" aria-label={label} {...inputProps} />
        <span className="c-form-control__indicator" aria-hidden="true" />
      </span>
    </label>
  );
}

export default function OwnWordList({ userId, targetLanguage }) {
  const { words, error, retry } = useUserWords(userId, targetLanguage);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const heading = useRef(null);
  const confirmDialog = useRef(null);

  // Words deleted elsewhere drop out of the selection on their own.
  const selectedWords = words?.filter((word) => selectedIds.has(word.id)) ?? [];
  const allSelected = words?.length > 0 && selectedWords.length === words.length;
  const languageLabel = getLanguage(targetLanguage).label;

  function toggleWord(id) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelectedIds(allSelected ? new Set() : new Set(words.map((word) => word.id)));
  }

  function askToDelete() {
    setDeleteError("");
    confirmDialog.current?.showModal();
  }

  async function handleDelete() {
    confirmDialog.current?.close();
    const toDelete = selectedWords;
    setDeleting(true);
    // The selected rows disappear, so keep the keyboard focus in the list.
    heading.current?.focus();
    const results = await Promise.allSettled(toDelete.map((word) => deleteUserWord(userId, word.id)));
    const failed = toDelete.filter((word, index) => {
      if (results[index].status === "fulfilled") return false;
      console.error(`„${word.sourceText}“ konnte nicht gelöscht werden:`, results[index].reason);
      return true;
    });
    // Words that could not be deleted stay selected, so the user can try again.
    setSelectedIds(new Set(failed.map((word) => word.id)));
    setDeleting(false);
    if (failed.length > 0) {
      const names = failed.map((word) => `„${word.sourceText}“`).join(", ");
      setDeleteError(`${names} konnte${failed.length > 1 ? "n" : ""} nicht gelöscht werden. Bitte versuche es erneut.`);
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.listHeader}>
        <h2 ref={heading} tabIndex={-1}>Deine Vokabeln{words?.length > 0 && ` (${words.length})`}</h2>
        {words?.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 />}
            disabled={selectedWords.length === 0}
            loading={deleting}
            onClick={askToDelete}
          >
            {selectedWords.length > 0 ? `Ausgewählte löschen (${selectedWords.length})` : "Ausgewählte löschen"}
          </Button>
        )}
      </div>
      {/* The first button gets the focus, so Enter cancels rather than deletes. Escape cancels too. */}
      <dialog
        ref={confirmDialog}
        className={styles.dialog}
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-text"
      >
        <h3 id="confirm-delete-title">
          {selectedWords.length === 1 ? "Vokabel löschen?" : `${selectedWords.length} Vokabeln löschen?`}
        </h3>
        <p id="confirm-delete-text">
          {selectedWords.length === 1
            ? `„${selectedWords[0].sourceText}“ wird endgültig gelöscht.`
            : "Die ausgewählten Vokabeln werden endgültig gelöscht."}
        </p>
        <div className={styles.dialogActions}>
          <Button variant="ghost" onClick={() => confirmDialog.current?.close()}>Abbrechen</Button>
          <Button icon={<Trash2 />} onClick={handleDelete}>Löschen</Button>
        </div>
      </dialog>
      {deleteError && <p role="alert" className={styles.error}>{deleteError}</p>}
      {error && (
        <>
          <p role="alert" className={styles.error}>Deine Vokabeln konnten nicht geladen werden.</p>
          <Button onClick={retry}>Erneut versuchen</Button>
        </>
      )}
      {!error && words === null && <p role="status">Vokabeln werden geladen …</p>}
      {words?.length === 0 && <p>Du hast noch keine eigenen Vokabeln.</p>}
      {words?.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className={styles.selectCell}>
                <SelectBox
                  label="Alle Vokabeln auswählen"
                  checked={allSelected}
                  indeterminate={selectedWords.length > 0 && !allSelected}
                  onChange={toggleAll}
                />
              </th>
              <th scope="col">Deutsch</th>
              <th scope="col">{languageLabel}</th>
            </tr>
          </thead>
          <tbody>
            {words.map((word) => (
              <tr key={word.id} data-selected={selectedIds.has(word.id) || undefined}>
                <td className={styles.selectCell}>
                  <SelectBox
                    label={`„${word.sourceText}“ auswählen`}
                    checked={selectedIds.has(word.id)}
                    onChange={() => toggleWord(word.id)}
                  />
                </td>
                <td lang="de">{word.sourceText}</td>
                <td lang={targetLanguage}>
                  {word.targetText}
                  {word.hiragana && ` (${word.hiragana})`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
