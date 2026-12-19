import { useState } from "react";
import useExerciseRound from "../hooks/useExerciseRound";
import ExerciseFrame from "./exercises/ExerciseFrame";
import ExerciseSelection from "./exercises/ExerciseSelection";
import JapaneseReading from "./exercises/JapaneseReading";
import JapaneseReadingSettings from "./exercises/JapaneseReadingSettings";
import { hasKanjiContent } from "../utils/japaneseReading";
import { getVocabularySides } from "../utils/vocabularyDirection";
import { getLanguage } from "../data/languages";
import OwnWordsSection from "./ownVocabulary/OwnWordsSection.jsx";
import useUserWords from "../hooks/useUserWords.js";
import { getOwnGroup, ownLevelId, toOwnGroupItems } from "../utils/userVocabulary.js";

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

function VocabularyRound({ words, targetLanguage, direction, showHiragana, backTo, onRoundComplete }) {
  const round = useExerciseRound(words, { exerciseType: "vocabulary", targetLanguage, onRoundComplete });
  const [hiraganaVisible, setHiraganaVisible] = useState(showHiragana);
  const language = getLanguage(targetLanguage);
  const directionLabel = direction === "reverse" ? `${language.label} → Deutsch` : `Deutsch → ${language.label}`;

  return (
    <ExerciseFrame title={`Vokabeln üben · ${directionLabel}`} round={round} backTo={backTo} vocabulary>
      {targetLanguage === "ja" && round.currentItem?.hiragana && hasKanjiContent(round.currentItem) && (
        <JapaneseReadingSettings checked={hiraganaVisible} onChange={setHiraganaVisible} />
      )}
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

export default function VocabularyExercise({ words = [], groups, targetLanguage = "es", userId, onRoundComplete }) {
  const own = useUserWords(userId, targetLanguage);
  // Own words belong to an account, so there are none without one.
  const ownLevel = userId
    ? {
        id: ownLevelId,
        label: "Eigene Vokabeln",
        notice: <OwnWordsSection {...own} targetLanguage={targetLanguage} onlyErrors />,
        section: <OwnWordsSection {...own} targetLanguage={targetLanguage} />,
      }
    : undefined;

  return (
    <ExerciseSelection
      title="Vokabeln üben"
      exerciseType="vocabulary"
      items={[...words, ...toOwnGroupItems(own.words ?? [])]}
      groups={[...groups, getOwnGroup(targetLanguage)]}
      ownLevel={ownLevel}
      targetLanguage={targetLanguage}
      allowDirectionSelection
    >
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
