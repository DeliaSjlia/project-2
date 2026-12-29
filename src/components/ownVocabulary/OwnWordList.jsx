import { useId, useRef, useState } from "react";
import { ListChecks, ListX, Pencil, Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";
import OwnWordDeleteDialog from "./OwnWordDeleteDialog.jsx";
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
  // What the last delete or edit did, for screen readers and as a visible note.
  const [status, setStatus] = useState("");
  const deleteHintId = useId();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // The word as it was when the edit started; it stays in the dialog even if it changes meanwhile.
  const [editingWord, setEditingWord] = useState(null);
  const heading = useRef(null);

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
    // Stays focusable while nothing is selected, so it can be found; it only explains then.
    if (selectedWords.length === 0) return;
    setDeleteError("");
    setStatus("");
    setConfirmingDelete(true);
  }

  function startEditing(word) {
    setStatus("");
    setEditingWord(word);
  }

  // Called after the confirmation has closed.
  async function handleDelete() {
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
    const deleted = toDelete.filter((word) => !failed.includes(word));
    if (deleted.length === 1) setStatus(`„${deleted[0].sourceText}“ wurde gelöscht.`);
    else if (deleted.length > 1) setStatus(`${deleted.length} Vokabeln wurden gelöscht.`);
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
              variant="plain"
              size="sm"
              icon={selectedWords.length === 0 ? <ListChecks /> : <ListX />}
              disabled={deleting}
              onClick={toggleAll}
            >
              {selectedWords.length === 0
                ? "Alle auswählen"
                : "Auswahl aufheben"}
            </Button>
            <Button
              variant="plain"
              size="sm"
              icon={<Trash2 />}
              aria-disabled={selectedWords.length === 0 || undefined}
              aria-describedby={selectedWords.length === 0 ? deleteHintId : undefined}
              loading={deleting}
              onClick={askToDelete}
            >
              {/* Disabled with nothing selected; "Alle" while nothing or everything is selected. */}
              {selectedWords.length > 0 && !allSelected
                ? "Ausgewählte löschen"
                : "Alle löschen"}
            </Button>
            <span id={deleteHintId} className={styles.visuallyHidden}>
              Wähle zuerst Vokabeln aus.
            </span>
          </div>
        )}
      </div>
      {/* Always in the page, so a screen reader notices when the text changes. */}
      <p role="status" className={status ? undefined : styles.visuallyHidden}>{status}</p>
      {confirmingDelete && (
        <OwnWordDeleteDialog
          words={selectedWords}
          onConfirm={handleDelete}
          onClose={() => setConfirmingDelete(false)}
        />
      )}
      {editingWord && (
        <OwnWordEditDialog
          key={editingWord.id}
          userId={userId}
          word={editingWord}
          targetLanguage={targetLanguage}
          onSaved={(text) => setStatus(`„${text}“ wurde gespeichert.`)}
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
      {words?.length === 0 && <p>Du hast noch keine eigenen Vokabeln. Füge oben deine ersten hinzu.</p>}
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
                    onClick={() => startEditing(word)}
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
