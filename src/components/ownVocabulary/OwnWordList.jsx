import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";
import useUserWords from "../../hooks/useUserWords.js";
import { deleteUserWord } from "../../services/userVocabularyService.js";
import styles from "./OwnVocabulary.module.css";

export default function OwnWordList({ userId, targetLanguage }) {
  const { words, error, retry } = useUserWords(userId, targetLanguage);
  const [deleteError, setDeleteError] = useState("");
  const heading = useRef(null);

  async function handleDelete(word) {
    setDeleteError("");
    // The button disappears with its word, so keep the keyboard focus in the list.
    heading.current?.focus();
    try {
      await deleteUserWord(userId, word.id);
    } catch (cause) {
      console.error("Die Vokabel konnte nicht gelöscht werden:", cause);
      setDeleteError(`„${word.sourceText}“ konnte nicht gelöscht werden. Bitte versuche es erneut.`);
    }
  }

  return (
    <section className={styles.section}>
      <h2 ref={heading} tabIndex={-1}>Deine Vokabeln{words?.length > 0 && ` (${words.length})`}</h2>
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
        <ul className={styles.list}>
          {words.map((word) => (
            <li key={word.id} className={styles.item}>
              <span lang="de">{word.sourceText}</span>
              <span lang={targetLanguage}>
                {word.targetText}
                {word.hiragana && ` (${word.hiragana})`}
              </span>
              <Button
                variant="plain"
                iconOnly
                icon={<Trash2 />}
                aria-label={`„${word.sourceText}“ löschen`}
                onClick={() => handleDelete(word)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
