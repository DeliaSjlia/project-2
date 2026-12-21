import { useState } from "react";
import useExerciseRound from "../../hooks/useExerciseRound";
import ExerciseFrame from "./ExerciseFrame";
import WrittenQuestion from "./WrittenQuestion";
import AnswerSettings from "./AnswerSettings";
import JapaneseReadingSettings from "./JapaneseReadingSettings";
import { hasKanjiContent } from "../../utils/japaneseReading";
import { getLanguage } from "../../data/languages";

export default function WrittenExercise({ exercises, title, exerciseType, targetLanguage = "es", showHiragana = false, backTo, onRoundComplete, renderPrompt, getSolutionText }) {
  const round = useExerciseRound(exercises, { exerciseType, targetLanguage, onRoundComplete });
  const [ignoreAccents, setIgnoreAccents] = useState(true);
  const [hiraganaVisible, setHiraganaVisible] = useState(showHiragana);
  const language = getLanguage(targetLanguage);
  const settings = round.currentItem && (targetLanguage === "ja" ? (
    <JapaneseReadingSettings checked={hiraganaVisible} disabled={!hasKanjiContent(round.currentItem)} onChange={setHiraganaVisible} />
  ) : (
    <AnswerSettings ignoreAccents={ignoreAccents} onChange={setIgnoreAccents} disabled={round.currentResult !== null} targetLanguage={targetLanguage} />
  ));

  return (
    <ExerciseFrame title={title} eyebrow="Satzbau" meta={`Deutsch → ${language.label}`} settings={settings} round={round} backTo={backTo}>
      {round.currentItem && (
        <WrittenQuestion
          key={`${round.roundNumber}:${round.currentIndex}`}
          item={round.currentItem}
          result={round.currentResult}
          ignoreAccents={ignoreAccents}
          targetLanguage={targetLanguage}
          showHiragana={hiraganaVisible}
          recordAnswer={round.recordAnswer}
          next={round.next}
          isLast={round.currentIndex === round.total - 1}
          renderPrompt={renderPrompt}
          getSolutionText={getSolutionText}
        />
      )}
    </ExerciseFrame>
  );
}
