import { useEffect } from "react";
import { Navigate, useParams } from "react-router";
import Button from "../components/ui/Button.jsx";
import VocabularyExercise from "../components/VocabularyExercise";
import TranslationExercise from "../components/TranslationExercise";
import FindMissingWordExercise from "../components/FindMissingWordExercise";
import useExerciseContent from "../hooks/useExerciseContent.js";
import { getExerciseType } from "../utils/exerciseNavigation.js";
import { isAvailableLanguage, saveSelectedLanguage } from "../utils/selectedLanguage.js";

// Exercise type → component and the content list it practises.
const exercises = {
  vocabulary: { Component: VocabularyExercise, contentKey: "vocabulary", itemsProp: "words" },
  translation: { Component: TranslationExercise, contentKey: "translations", itemsProp: "exercises" },
  missingWord: { Component: FindMissingWordExercise, contentKey: "missingWords", itemsProp: "exercises" },
};

export default function ExercisePage({ userId, onRoundComplete }) {
  const { language, exercise } = useParams();
  const config = exercises[getExerciseType(exercise)];
  const valid = Boolean(config) && isAvailableLanguage(language);
  const { content, error, retry } = useExerciseContent(valid ? language : null);

  // An exercise opened by link also sets the language shown on the start page.
  useEffect(() => {
    saveSelectedLanguage(language);
  }, [language]);

  if (!valid) {
    return <Navigate to="/" replace />;
  }

  if (content === null) {
    return (
      <section>
        {error ? (
          <>
            <p role="alert">Die Übungen konnten nicht geladen werden.</p>
            <Button onClick={retry}>Erneut versuchen</Button>
          </>
        ) : (
          <p role="status">Übungen werden geladen …</p>
        )}
      </section>
    );
  }

  const { Component, contentKey, itemsProp } = config;

  return (
    <Component
      key={`${language}:${exercise}:${userId ?? "guest"}`}
      {...{ [itemsProp]: content[contentKey] }}
      groups={content.groups}
      targetLanguage={language}
      userId={userId}
      onRoundComplete={onRoundComplete}
    />
  );
}
