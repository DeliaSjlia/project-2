import { useEffect } from "react";
import { Navigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import OwnWordForm from "../components/ownVocabulary/OwnWordForm.jsx";
import OwnWordList from "../components/ownVocabulary/OwnWordList.jsx";
import { getLanguage } from "../data/languages.js";
import { isAvailableLanguage, saveSelectedLanguage } from "../utils/selectedLanguage.js";
import styles from "../components/ownVocabulary/OwnVocabulary.module.css";

export default function OwnVocabularyPage({ userId }) {
  const { language } = useParams();

  // A page opened by link also sets the language shown on the start page.
  useEffect(() => {
    saveSelectedLanguage(language);
  }, [language]);

  if (!isAvailableLanguage(language)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div key={`${language}:${userId}`} className={styles.page}>
      <Button
        variant="text"
        icon={<ArrowLeft />}
        to="/"
      >
        Zurück
      </Button>
      <h1>Eigene Vokabeln · {getLanguage(language).label}</h1>
      <OwnWordForm userId={userId} targetLanguage={language} />
      <OwnWordList userId={userId} targetLanguage={language} />
    </div>
  );
}
