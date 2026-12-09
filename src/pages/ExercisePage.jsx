import { useEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import VocabularyExercise from "../components/VocabularyExercise";
import TranslationExercise from "../components/TranslationExercise";
import FindMissingWordExercise from "../components/FindMissingWordExercise";
import { mockExerciseContent } from "../data/mockExerciseContent";
import { saveSelectedLanguage } from "../utils/selectedLanguage.js";

// URL segment → component and the content list it practises.
const exercises = {
  vocabulary: { Component: VocabularyExercise, contentKey: "vocabulary", itemsProp: "words" },
  translation: { Component: TranslationExercise, contentKey: "translations", itemsProp: "exercises" },
  "missing-word": { Component: FindMissingWordExercise, contentKey: "missingWords", itemsProp: "exercises" },
};

export default function ExercisePage({ userId, onRoundComplete }) {
  const { language, exercise } = useParams();
  const navigate = useNavigate();
  const content = mockExerciseContent[language];
  const config = exercises[exercise];

  // An exercise opened by link also sets the language shown on the start page.
  useEffect(() => {
    saveSelectedLanguage(language);
  }, [language]);

  if (!content || !config) {
    return <Navigate to="/" replace />;
  }

  const { Component, contentKey, itemsProp } = config;

  function closeExercise() {
    navigate("/");
  }

  return (
    <Component
      key={`${language}:${exercise}:${userId ?? "guest"}`}
      {...{ [itemsProp]: content[contentKey] }}
      groups={content.groups}
      targetLanguage={language}
      onClose={closeExercise}
      onRoundComplete={onRoundComplete}
    />
  );
}
