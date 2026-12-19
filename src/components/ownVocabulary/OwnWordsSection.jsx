import Button from "../ui/Button.jsx";
import { getOwnVocabularyHref } from "../../utils/exerciseNavigation.js";

// What the vocabulary selection shows about the user's own words when there is nothing
// to practise. In the overview only a failed load is worth a message (onlyErrors); on the
// own level, loading and an empty list are explained too.
export default function OwnWordsSection({ words, error, retry, targetLanguage, onlyErrors = false }) {
  if (error) {
    return (
      <section>
        <p role="alert">Deine eigenen Vokabeln konnten nicht geladen werden.</p>
        <Button onClick={retry}>Erneut versuchen</Button>
      </section>
    );
  }
  if (onlyErrors) return null;
  if (words === null) return <p role="status">Vokabeln werden geladen …</p>;
  return (
    <section>
      <p>Du hast noch keine eigenen Vokabeln.</p>
      <Button variant="plain" to={getOwnVocabularyHref(targetLanguage)}>Eigene Vokabeln hinzufügen</Button>
    </section>
  );
}
