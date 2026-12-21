import { useState } from "react";
import useExerciseRound from "../hooks/useExerciseRound";
import ExerciseFrame from "./exercises/ExerciseFrame";
import ExerciseSelection from "./exercises/ExerciseSelection";
import VocabularyCard from "./exercises/VocabularyCard";
import JapaneseReadingSettings from "./exercises/JapaneseReadingSettings";
import { hasKanjiContent } from "../utils/japaneseReading";
import { getLanguage } from "../data/languages";

function VocabularyRound({ words, targetLanguage, direction, showHiragana, backTo, onRoundComplete }) {
  const round = useExerciseRound(words, { exerciseType: "vocabulary", targetLanguage, onRoundComplete });
  const [hiraganaVisible, setHiraganaVisible] = useState(showHiragana);
  const language = getLanguage(targetLanguage);
  const directionLabel = direction === "reverse" ? `${language.label} → Deutsch` : `Deutsch → ${language.label}`;
  const settings = targetLanguage === "ja" && round.currentItem && (
    <JapaneseReadingSettings checked={hiraganaVisible} disabled={!hasKanjiContent(round.currentItem)} onChange={setHiraganaVisible} />
  );

  return (
    <ExerciseFrame title="Vokabeln üben" meta={directionLabel} settings={settings} round={round} backTo={backTo} vocabulary>
      {round.currentItem && (
        <VocabularyCard
          key={`${round.roundNumber}:${round.currentIndex}`}
          word={round.currentItem}
          direction={direction}
          onAnswer={round.answerAndNext}
          showHiragana={hiraganaVisible}
        />
      )}
    </ExerciseFrame>
  );
}

export default function VocabularyExercise({ words = [], groups, targetLanguage = "es", onRoundComplete }) {
  return (
    <ExerciseSelection title="Vokabeln üben" exerciseType="vocabulary" items={words} groups={groups} targetLanguage={targetLanguage} allowDirectionSelection>
      {(selectedItems, selectionHref, settings) => (
        <VocabularyRound
          key={selectionHref}
          words={selectedItems}
          targetLanguage={targetLanguage}
          direction={settings.direction}
          showHiragana={settings.showHiragana}
          backTo={selectionHref}
          onRoundComplete={onRoundComplete}
        />
      )}
    </ExerciseSelection>
  );
}
