import { useSearchParams } from "react-router";
import ExerciseCard from "../components/ExerciseCard";
import Teaser from "../components/Teaser";
import LanguagePicker from "../components/LanguagePicker";
import LearningDashboard from "../components/LearningDashboard";
import VocabularyExercise from "../components/VocabularyExercise";
import TranslationExercise from "../components/TranslationExercise";
import FindMissingWordExercise from "../components/FindMissingWordExercise";
import { mockExerciseContent } from "../data/mockExerciseContent";
import { exerciseCards } from "../data/exerciseCards";
import { getLanguage } from "../data/languages";
import { getExerciseHref } from "../utils/exerciseNavigation";
import styles from "./HomePage.module.css";

export default function HomePage({ userId, authLoading, onRoundComplete }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedExercise = searchParams.get("exercise");
  const activeExercise = ["vocabulary", "translation", "missingWord"].includes(requestedExercise)
    ? requestedExercise
    : null;
  const selectedLanguage = getLanguage(searchParams.get("language")).code;
  const content = mockExerciseContent[selectedLanguage];
  const exerciseKey = `${selectedLanguage}:${userId ?? "guest"}`;

  return (
    <>
      {activeExercise === null && (
        <LearningDashboard key={userId ?? "guest"} userId={userId} authLoading={authLoading} />
      )}
      {activeExercise === "vocabulary" ? (
        <VocabularyExercise
          key={exerciseKey}
          words={content.vocabulary}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onRoundComplete={onRoundComplete}
        />
      ) : activeExercise === "translation" ? (
        <TranslationExercise
          key={exerciseKey}
          exercises={content.translations}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onRoundComplete={onRoundComplete}
        />
      ) : activeExercise === "missingWord" ? (
        <FindMissingWordExercise
          key={exerciseKey}
          exercises={content.missingWords}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onRoundComplete={onRoundComplete}
        />
      ) : (
        <div className={styles.content}>
          <section className={styles.section}>
            <h1>Sprich wie ein Einheimischer.</h1>
            <p>
              Spanisch, Italienisch oder Japanisch — lerne aus dem Deutschen
              in nur 15 Minuten täglich.
            </p>
          </section>

          <section className={styles.section}>
            <h2>Welche Sprache wartet auf dich?</h2>

            <LanguagePicker
              value={selectedLanguage}
              onChange={(language) => setSearchParams({ language }, { replace: true })}
            />
          </section>

          <section className={styles.section}>
            <h2>Was möchtest du heute üben?</h2>

            <div className="c-card-grid">
              {exerciseCards.map(({ id, ...card }) => (
                <ExerciseCard
                  key={id}
                  {...card}
                  to={getExerciseHref({ exerciseType: id, targetLanguage: selectedLanguage })}
                />
              ))}
            </div>
          </section>

          <div className="c-card-grid">
            <Teaser
              title="Mit kleinen Schritten zum Ziel"
              description="Eine kurze Lektion am Morgen, ein paar neue Wörter in der Mittagspause: Du bestimmst, wann und wie du lernst."
            />
            <Teaser
              title="Deine Reise beginnt heute."
              description="Erstelle dein Konto und starte direkt mit der ersten Lektion."
            />
          </div>
        </div>
      )}
    </>
  );
}
