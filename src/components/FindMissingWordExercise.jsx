import { useId, useState } from "react";
import useExerciseRound from "../hooks/useExerciseRound";
import ExerciseSelection from "./exercises/ExerciseSelection";
import ExerciseFrame from "./exercises/ExerciseFrame";
import { mockLearningGroups } from "../data/mockLearningGroups";
import JapaneseReadingText from "./exercises/JapaneseReadingText";
import JapaneseReadingSettings from "./exercises/JapaneseReadingSettings";
import Button from "./ui/Button";
import { evaluateClozeAnswers, getClozeParts } from "../utils/clozeExercise";
import { formatJapaneseChoice, hasKanjiContent } from "../utils/japaneseReading";
import styles from "./FindMissingWordExercise.module.css";

function ClozeQuestion({ item, result, targetLanguage, showHiragana, recordAnswer, next, isLast }) {
  const [answers, setAnswers] = useState(() => item.gaps.map(() => ""));
  const questionId = useId();
  const checked = result !== null;
  const evaluation = evaluateClozeAnswers(item, answers);
  const readings = targetLanguage === "ja" ? item.kanjiReadings : undefined;

  function handleCheck(event) {
    event.preventDefault();
    if (checked || !evaluation.complete) return;
    recordAnswer(evaluation.correct, JSON.stringify(answers));
  }

  return (
    <>
      <form onSubmit={handleCheck} className={styles.form}>
        <div>
          <h3 lang={targetLanguage}><JapaneseReadingText text={item.title} readings={readings} showReadings={showHiragana} /></h3>
          <p id={`${questionId}-instructions`}>Lies den Text und wähle für jede Lücke das passende Wort aus.</p>
          <p className={styles.meta}>{item.gaps.length} Lücken · je {item.gaps[0].options.length} Wörter zur Auswahl</p>
          {!showHiragana && readings && Object.keys(readings).length > 0 && (
            <p className={styles.meta}>Unterstrichene Wörter: Lesung per Maus, Tastatur oder Antippen anzeigen. Mit Escape schließen.</p>
          )}
        </div>
        <p lang={targetLanguage} className={styles.passage}>
          {getClozeParts(item.text).map((part, partIndex) => {
            if (part.text !== undefined) return <JapaneseReadingText key={partIndex} text={part.text} readings={readings} showReadings={showHiragana} />;
            const index = part.gapIndex;
            const gap = item.gaps[index];
            const correct = checked && evaluation.correctGaps[index];
            const feedbackId = `${questionId}-feedback-${index}`;
            return (
              <span key={partIndex} className={styles.gap}>
                <select
                  aria-label={`Lücke ${index + 1}`}
                  aria-describedby={`${questionId}-instructions${checked ? ` ${feedbackId}` : ""}`}
                  aria-invalid={checked && !correct ? true : undefined}
                  name={`gap-${index + 1}`}
                  value={answers[index]}
                  disabled={checked}
                  required
                  className={styles.select}
                  data-result={checked ? (correct ? "correct" : "incorrect") : undefined}
                  onChange={(event) => {
                    const value = event.target.value;
                    setAnswers((previous) => previous.map((answer, answerIndex) => answerIndex === index ? value : answer));
                  }}
                >
                  <option value="" disabled>{index + 1}. …</option>
                  {gap.options.map((option) => (
                    <option key={option} value={option}>
                      {targetLanguage === "ja" ? formatJapaneseChoice(option, gap.readings) : option}
                    </option>
                  ))}
                </select>
                {checked && (
                  <span id={feedbackId} lang="de" className={styles.feedback}>
                    {correct ? "✓" : "✗"}
                    <span className={styles.srOnly}>{correct ? " Richtig" : " Richtig ist: "}</span>
                    {!correct && (
                      <span lang={targetLanguage}>
                        {" → "}{targetLanguage === "ja" ? formatJapaneseChoice(gap.answer, gap.readings) : gap.answer}
                      </span>
                    )}
                  </span>
                )}
              </span>
            );
          })}
        </p>
        <p>{answers.filter(Boolean).length} von {item.gaps.length} Lücken ausgefüllt</p>
        <Button type="submit" disabled={!evaluation.complete || checked}>Text prüfen</Button>
      </form>
      <div role="status" className={styles.result}>
        {checked && (
          <p>{evaluation.correct ? "Alles richtig! ✓" : `${evaluation.correctCount} von ${item.gaps.length} Lücken richtig.`}</p>
        )}
      </div>
      {checked && <Button onClick={next}>{isLast ? "Ergebnis anzeigen" : "Nächster Text"}</Button>}
    </>
  );
}

function ClozeRound({ exercises, targetLanguage, showHiragana = false, backTo, onRoundComplete }) {
  const round = useExerciseRound(exercises, { exerciseType: "missingWord", targetLanguage, onRoundComplete });
  const [hiraganaVisible, setHiraganaVisible] = useState(showHiragana);
  return (
    <ExerciseFrame title="Lückentext" round={round} backTo={backTo}>
      {targetLanguage === "ja" && round.currentItem && hasKanjiContent(round.currentItem) && (
        <JapaneseReadingSettings checked={hiraganaVisible} onChange={setHiraganaVisible} />
      )}
      {round.currentItem && (
        <ClozeQuestion
          key={`${round.roundNumber}:${round.currentIndex}`}
          item={round.currentItem}
          result={round.currentResult}
          targetLanguage={targetLanguage}
          showHiragana={hiraganaVisible}
          recordAnswer={round.recordAnswer}
          next={round.next}
          isLast={round.currentIndex === round.total - 1}
        />
      )}
    </ExerciseFrame>
  );
}

export default function FindMissingWordExercise({ exercises = [], groups = mockLearningGroups, targetLanguage = "es", onRoundComplete }) {
  return (
    <ExerciseSelection
      title="Lückentext"
      exerciseType="missingWord"
      items={exercises}
      groups={groups}
      targetLanguage={targetLanguage}
      allowReadingSelection={false}
      difficultyDescriptions={{
        beginner: `Kurze Texte mit 3 Lücken und je 2 einfachen Wörtern zur Auswahl.${targetLanguage === "ja" ? " Ohne Kanji – nur Hiragana und Katakana." : ""}`,
        medium: "Längere Texte mit 4 Lücken und je 3 Wörtern zur Auswahl.",
        hard: "Anspruchsvolle Texte mit 6 Lücken und je 4 ähnlichen Wörtern oder Wortformen zur Auswahl.",
      }}
    >
      {(selectedItems, selectionHref) => (
        <ClozeRound
          key={selectionHref}
          targetLanguage={targetLanguage}
          exercises={selectedItems}
          backTo={selectionHref}
          onRoundComplete={onRoundComplete}
        />
      )}
    </ExerciseSelection>
  );
}
