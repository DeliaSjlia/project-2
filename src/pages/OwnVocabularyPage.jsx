import { Fragment, useEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import OwnWordForm from "../components/ownVocabulary/OwnWordForm.jsx";
import OwnWordList from "../components/ownVocabulary/OwnWordList.jsx";
import LanguagePicker from "../components/LanguagePicker.jsx";
import { getOwnVocabularyHref } from "../utils/exerciseNavigation.js";
import { isAvailableLanguage, saveSelectedLanguage } from "../utils/selectedLanguage.js";
import styles from "../components/ownVocabulary/OwnVocabulary.module.css";

export default function OwnVocabularyPage({ userId }) {
  const { language } = useParams();
  const navigate = useNavigate();

  // A page opened by link also sets the language shown on the start page.
  useEffect(() => {
    saveSelectedLanguage(language);
  }, [language]);

  if (!isAvailableLanguage(language)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={styles.page}>
      <Button
        variant="text"
        icon={<ArrowLeft />}
        to="/"
      >
        Zurück
      </Button>
      <h1>Eigene Vokabeln</h1>
      <p>
        Füge Wörter hinzu, die du üben möchtest. Du findest sie in der
        Vokabelübung unter „Eigene Vokabeln“.
      </p>
      {/* Outside the keyed part, so the picker keeps the keyboard focus when the language changes. */}
      <LanguagePicker
        compact
        value={language}
        onChange={(code) => navigate(getOwnVocabularyHref(code), { replace: true })}
      />
      {/* A new language starts with an empty form and its own list. */}
      <Fragment key={`${language}:${userId}`}>
        <OwnWordForm userId={userId} targetLanguage={language} />
        <OwnWordList userId={userId} targetLanguage={language} />
      </Fragment>
    </div>
  );
}
