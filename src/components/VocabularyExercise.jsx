import { useState } from "react";
import useExerciseRound from "../hooks/useExerciseRound";
import ExerciseFrame from "./exercises/ExerciseFrame";
import ExerciseSelection from "./exercises/ExerciseSelection";
import { mockLearningGroups } from "../data/mockLearningGroups";
import JapaneseReading from "./exercises/JapaneseReading";
import { getVocabularySides } from "../utils/vocabularyDirection";
import { getLanguage } from "../data/languages";

function VocabularyCard({ word, direction, onAnswer, showHiragana }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const sides = getVocabularySides(word, direction);
  const visibleSide = isFlipped ? sides.back : sides.front;

  return (
    <>
      <p>{isFlipped ? "Übersetzung" : "Tippe auf die Karte, um die Übersetzung zu sehen."}</p>
      <button type="button" onClick={() => setIsFlipped((previous) => !previous)}>
        <span lang={visibleSide.language}>
          {visibleSide.text}
        </span>
      </button>
      <JapaneseReading
        text={visibleSide.text}
        reading={visibleSide.reading}
        visible={visibleSide.language === "ja" && showHiragana}
      />
      {isFlipped && (
        <div>
          <button type="button" onClick={() => onAnswer(false)}>Nicht gewusst</button>
          <button type="button" onClick={() => onAnswer(true)}>Gewusst ✓</button>
        </div>
      )}
    </>
  );
}

function VocabularyRound({ words, targetLanguage, direction, showHiragana, onClose, onRoundComplete }) {
  const round = useExerciseRound(words, { exerciseType: "vocabulary", targetLanguage, onRoundComplete });
  const language = getLanguage(targetLanguage);
  const directionLabel = direction === "reverse" ? `${language.label} → Deutsch` : `Deutsch → ${language.label}`;

  return (
    <ExerciseFrame title={`Vokabeln üben · ${directionLabel}`} round={round} onClose={onClose} vocabulary>
      {round.currentItem && (
        <VocabularyCard
          key={`${round.roundNumber}:${round.currentIndex}`}
          word={round.currentItem}
          direction={direction}
          onAnswer={round.answerAndNext}
          showHiragana={showHiragana}
        />
      )}
    </ExerciseFrame>
  );
}

export default function VocabularyExercise({ words = [], groups = mockLearningGroups, targetLanguage = "es", onClose, onRoundComplete }) {
  return (
    <ExerciseSelection title="Vokabeln üben" items={words} groups={groups} targetLanguage={targetLanguage} allowDirectionSelection onClose={onClose}>
      {(selectedItems, backToSelection, settings) => (
        <VocabularyRound
          words={selectedItems}
          targetLanguage={targetLanguage}
          direction={settings.direction}
          showHiragana={settings.showHiragana}
          onClose={backToSelection}
          onRoundComplete={onRoundComplete}
        />
      )}
    </ExerciseSelection>
  );
}
