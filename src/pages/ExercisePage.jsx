import { useEffect } from "react";
import { Navigate, useParams } from "react-router";
import VocabularyExercise from "../components/VocabularyExercise";
import TranslationExercise from "../components/TranslationExercise";
import FindMissingWordExercise from "../components/FindMissingWordExercise";
import { mockExerciseContent } from "../data/mockExerciseContent";
import { getExerciseType } from "../utils/exerciseNavigation.js";
import { saveSelectedLanguage } from "../utils/selectedLanguage.js";

// Exercise type → component and the content list it practises.
const exercises = {
  vocabulary: { Component: VocabularyExercise, contentKey: "vocabulary", itemsProp: "words" },
  translation: { Component: TranslationExercise, contentKey: "translations", itemsProp: "exercises" },
  missingWord: { Component: FindMissingWordExercise, contentKey: "missingWords", itemsProp: "exercises" },
};

export default function ExercisePage({ userId, onRoundComplete }) {
  const { language, exercise } = useParams();
  const content = mockExerciseContent[language];
  const config = exercises[getExerciseType(exercise)];

  // An exercise opened by link also sets the language shown on the start page.
  useEffect(() => {
    saveSelectedLanguage(language);
  }, [language]);

  if (!content || !config) {
    return <Navigate to="/" replace />;
  }

  const { Component, contentKey, itemsProp } = config;

  return (
    <Component
      key={`${language}:${exercise}:${userId ?? "guest"}`}
      {...{ [itemsProp]: content[contentKey] }}
      groups={content.groups}
      targetLanguage={language}
      onRoundComplete={onRoundComplete}
    />
  );
}
