import { useRef, useState } from "react";
import { ListChecks, ListX, Pencil, Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";
import OwnWordEditDialog from "./OwnWordEditDialog.jsx";
import useUserWords from "../../hooks/useUserWords.js";
import { deleteUserWord } from "../../services/userVocabularyService.js";
import { getLanguage } from "../../data/languages.js";
import styles from "./OwnVocabulary.module.css";

// A checkbox in a table cell: the column or row says what it selects, so the label is only for screen readers.
function SelectBox({ label, ...inputProps }) {
  return (
    <label
      className={`c-form-control c-form-control--checkbox ${styles.selectBox}`}
    >
      <span className="c-form-control__control">
        <input
          type="checkbox"
          className="c-form-control__input"
          aria-label={label}
          {...inputProps}
        />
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
  // The word as it was when the edit started; it stays in the dialog even if it changes meanwhile.
  const [editingWord, setEditingWord] = useState(null);
  const heading = useRef(null);
  const confirmDialog = useRef(null);

  // Words deleted elsewhere drop out of the selection on their own.
  const selectedWords = words?.filter((word) => selectedIds.has(word.id)) ?? [];
  const allSelected =
    words?.length > 0 && selectedWords.length === words.length;
  const languageLabel = getLanguage(targetLanguage).label;

  function toggleWord(id) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Selects everything while nothing is selected, otherwise clears the selection.
  function toggleAll() {
    setSelectedIds(
      selectedWords.length === 0
        ? new Set(words.map((word) => word.id))
        : new Set(),
    );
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
    const results = await Promise.allSettled(
      toDelete.map((word) => deleteUserWord(userId, word.id)),
    );
    const failed = toDelete.filter((word, index) => {
      if (results[index].status === "fulfilled") return false;
      console.error(
        `„${word.sourceText}“ konnte nicht gelöscht werden:`,
        results[index].reason,
      );
      return true;
    });
    // Words that could not be deleted stay selected, so the user can try again.
    setSelectedIds(new Set(failed.map((word) => word.id)));
    setDeleting(false);
    if (failed.length > 0) {
      const names = failed.map((word) => `„${word.sourceText}“`).join(", ");
      setDeleteError(
        `${names} konnte${failed.length > 1 ? "n" : ""} nicht gelöscht werden. Bitte versuche es erneut.`,
      );
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.listHeader}>
        <h2 ref={heading} tabIndex={-1}>
          Deine Vokabeln{words?.length > 0 && ` (${words.length})`}
        </h2>
        {words?.length > 0 && (
          <div className={styles.listActions}>
            <Button
              variant="text"
              size="sm"
              disabled={deleting}
              onClick={toggleAll}
            >
              {selectedWords.length === 0
                ? "Alle auswählen"
                : "Auswahl aufheben"}
            </Button>
            <Button
              variant="text"
              size="sm"
              disabled={selectedWords.length === 0}
              loading={deleting}
              onClick={askToDelete}
            >
              {/* Disabled with nothing selected; "Alle" while nothing or everything is selected. */}
              {selectedWords.length > 0 && !allSelected
                ? "Ausgewählte löschen"
                : "Alle löschen"}
            </Button>
          </div>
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
          {selectedWords.length === 1
            ? "Vokabel löschen?"
            : `${selectedWords.length} Vokabeln löschen?`}
        </h3>
        <p id="confirm-delete-text">
          {selectedWords.length === 1
            ? `„${selectedWords[0].sourceText}“ wird endgültig gelöscht.`
            : "Die ausgewählten Vokabeln werden endgültig gelöscht."}
        </p>
        <div className={styles.dialogActions}>
          <Button
            variant="ghost"
            onClick={() => confirmDialog.current?.close()}
          >
            Abbrechen
          </Button>
          <Button icon={<Trash2 />} onClick={handleDelete}>
            Löschen
          </Button>
        </div>
      </dialog>
      {editingWord && (
        <OwnWordEditDialog
          key={editingWord.id}
          userId={userId}
          word={editingWord}
          targetLanguage={targetLanguage}
          onClose={() => setEditingWord(null)}
        />
      )}
      {deleteError && (
        <p role="alert" className={styles.error}>
          {deleteError}
        </p>
      )}
      {error && (
        <>
          <p role="alert" className={styles.error}>
            Deine Vokabeln konnten nicht geladen werden.
          </p>
          <Button onClick={retry}>Erneut versuchen</Button>
        </>
      )}
      {!error && words === null && (
        <p role="status">Vokabeln werden geladen …</p>
      )}
      {words?.length === 0 && <p>Du hast noch keine eigenen Vokabeln.</p>}
      {words?.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className={styles.selectCell}>
                <span className={styles.visuallyHidden}>Auswahl</span>
              </th>
              <th scope="col">Deutsch</th>
              <th scope="col">{languageLabel}</th>
              <th scope="col" className={styles.actionCell}>
                <span className={styles.visuallyHidden}>Bearbeiten</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {words.map((word) => (
              <tr
                key={word.id}
                data-selected={selectedIds.has(word.id) || undefined}
              >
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
                <td className={styles.actionCell}>
                  <Button
                    variant="plain"
                    size="sm"
                    icon={<Pencil />}
                    iconOnly
                    aria-label={`„${word.sourceText}“ bearbeiten`}
                    disabled={deleting}
                    onClick={() => setEditingWord(word)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
