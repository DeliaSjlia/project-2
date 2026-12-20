import { useState } from "react";
import ExerciseCard from "../components/ExerciseCard";
import Teaser from "../components/Teaser";
import LanguagePicker from "../components/LanguagePicker";
import LearningStatistics from "../components/LearningStatistics";
import { exerciseCards, ownVocabularyCard } from "../data/exerciseCards";
import { getExerciseHref, getOwnVocabularyHref } from "../utils/exerciseNavigation";
import {
  loadSelectedLanguage,
  saveSelectedLanguage,
} from "../utils/selectedLanguage.js";
import styles from "./HomePage.module.css";

export default function HomePage({ userId, authLoading }) {
  const [selectedLanguage, setSelectedLanguage] =
    useState(loadSelectedLanguage);

  function selectLanguage(language) {
    setSelectedLanguage(language);
    saveSelectedLanguage(language);
  }

  return (
    <>
      <div className={styles.content}>
        <section className={styles.section}>
          <h1>Sprich wie ein Einheimischer.</h1>
          <p>
            Spanisch, Italienisch oder Japanisch — lerne aus dem Deutschen in
            nur 15 Minuten täglich.
          </p>
        </section>

        <LearningStatistics
          key={userId ?? "guest"}
          userId={userId}
          authLoading={authLoading}
        />

        <section className={styles.section}>
          <h2>Welche Sprache wartet auf dich?</h2>

          <LanguagePicker value={selectedLanguage} onChange={selectLanguage} />
        </section>

        <section className={styles.section}>
          <h2>Was möchtest du heute üben?</h2>

          <div className="c-card-grid">
            {exerciseCards.map(({ id, ...card }) => (
              <ExerciseCard
                key={id}
                {...card}
                to={getExerciseHref({
                  exerciseType: id,
                  targetLanguage: selectedLanguage,
                })}
              />
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2>Deine eigenen Vokabeln</h2>

          <div className="c-card-grid">
            <ExerciseCard {...ownVocabularyCard} to={getOwnVocabularyHref(selectedLanguage)} />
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
    </>
  );
}
