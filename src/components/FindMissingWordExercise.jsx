import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Info, Layers, TextSelect } from "lucide-react";
import useExerciseRound from "../hooks/useExerciseRound";
import ExerciseSelection from "./exercises/ExerciseSelection";
import ExerciseFrame from "./exercises/ExerciseFrame";
import JapaneseReadingText from "./exercises/JapaneseReadingText";
import JapaneseReadingSettings from "./exercises/JapaneseReadingSettings";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { evaluateClozeAnswers, getClozeParts } from "../utils/clozeExercise";
import { formatJapaneseChoice, hasKanjiContent } from "../utils/japaneseReading";
import { getLanguage } from "../data/languages";

function ClozeQuestion({ item, result, targetLanguage, showHiragana, recordAnswer, next, isLast }) {
  const [answers, setAnswers] = useState(() => item.gaps.map(() => ""));
  const questionId = useId();
  const titleId = `${questionId}-title`;
  const instructionsId = `${questionId}-instructions`;
  const answersId = `${questionId}-answers`;
  const titleRef = useRef(null);
  const checked = result !== null;
  const evaluation = evaluateClozeAnswers(item, answers);
  const readings = targetLanguage === "ja" ? item.kanjiReadings : undefined;
  const filledCount = answers.filter(Boolean).length;

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function handleCheck(event) {
    event.preventDefault();
    if (checked || !evaluation.complete) return;
    recordAnswer(evaluation.correct, JSON.stringify(answers));
  }

  return (
    <form onSubmit={handleCheck} className="c-cloze__form" aria-labelledby={titleId}>
      <Card className="c-card--learning c-cloze__text" aria-labelledby={titleId}>
        <div className="c-cloze__heading">
          <span className="c-icon-background" aria-hidden="true"><TextSelect size={20} /></span>
          <h2 id={titleId} ref={titleRef} tabIndex={-1} lang={targetLanguage}><JapaneseReadingText text={item.title} readings={readings} showReadings={showHiragana} /></h2>
        </div>
        <div className="c-cloze__instructions">
          <p id={instructionsId}>Lies den Text und wähle für jede Lücke das passende Wort aus.</p>
          {!showHiragana && readings && Object.keys(readings).length > 0 && (
            <p className="c-cloze__reading-hint"><Info size={16} aria-hidden="true" /><span>Unterstrichene Wörter zeigen ihre Lesung bei Hover, Fokus oder Antippen. Esc schließt den Hinweis.</span></p>
          )}
        </div>
        <p lang={targetLanguage} className="c-cloze__passage" data-readings={showHiragana && readings ? "visible" : undefined}>
          {getClozeParts(item.text).map((part, partIndex) => {
            if (part.text !== undefined) return <JapaneseReadingText key={partIndex} text={part.text} readings={readings} showReadings={showHiragana} />;
            const index = part.gapIndex;
            const gap = item.gaps[index];
            const correct = checked && evaluation.correctGaps[index];
            const feedbackId = `${questionId}-feedback-${index}`;
            return (
              <span key={partIndex} className="c-cloze__gap">
                <span className="c-cloze__control">
                  <select
                    aria-label={`Lücke ${index + 1}`}
                    aria-describedby={checked ? `${instructionsId} ${feedbackId}` : instructionsId}
                    aria-invalid={checked && !correct ? true : undefined}
                    name={`gap-${index + 1}`}
                    value={answers[index]}
                    disabled={checked}
                    required
                    className="c-cloze__select"
                    data-result={checked ? (correct ? "correct" : "incorrect") : undefined}
                    onChange={(event) => {
                      const value = event.target.value;
                      setAnswers((previous) => previous.map((answer, answerIndex) => answerIndex === index ? value : answer));
                    }}
                  >
                    <option value="" disabled>{index + 1}. Wort wählen</option>
                    {gap.options.map((option) => (
                      <option key={option} value={option}>
                        {targetLanguage === "ja" ? formatJapaneseChoice(option, gap.readings) : option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="c-cloze__select-icon" size={16} aria-hidden="true" />
                </span>
                {checked && (
                  <span id={feedbackId} lang="de" className="c-cloze__feedback">
                    {correct ? "✓" : "✗"}
                    <span className="u-visually-hidden">{correct ? " Richtig" : " Richtig ist: "}</span>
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
      </Card>
      <Card as="aside" className="c-cloze__answers" aria-labelledby={answersId}>
        <h2 id={answersId} className="c-cloze__answers-title"><span className="c-icon-background" aria-hidden="true"><Layers size={20} /></span>Deine Antworten</h2>
        <div className="c-cloze__completion">
          <p role="status" aria-atomic="true"><strong>{filledCount} von {item.gaps.length}</strong> Lücken ausgefüllt</p>
          <div className="c-cloze__segments" aria-hidden="true">
            {item.gaps.map((_, index) => <span key={index} data-filled={Boolean(answers[index])} />)}
          </div>
        </div>
        <p className="c-cloze__meta">{item.gaps[0].options.length} Wörter pro Lücke zur Auswahl.</p>
        <div role="status" aria-atomic="true" className="c-cloze__result" data-result={checked ? (evaluation.correct ? "correct" : "incorrect") : undefined}>
          {checked && <p>{evaluation.correct ? "Alles richtig! ✓" : `${evaluation.correctCount} von ${item.gaps.length} Lücken richtig.`}</p>}
        </div>
        {checked ? (
          <Button onClick={next}>{isLast ? "Ergebnis anzeigen" : "Nächster Text"}</Button>
        ) : (
          <Button type="submit" disabled={!evaluation.complete} icon={<Check />} iconPosition="end">Text prüfen</Button>
        )}
      </Card>
    </form>
  );
}

function ClozeRound({ exercises, targetLanguage, showHiragana = false, backTo, onRoundComplete }) {
  const round = useExerciseRound(exercises, { exerciseType: "missingWord", targetLanguage, onRoundComplete });
  const [hiraganaVisible, setHiraganaVisible] = useState(showHiragana);
  const settings = targetLanguage === "ja" && round.currentItem && (
    <JapaneseReadingSettings checked={hiraganaVisible} disabled={!hasKanjiContent(round.currentItem)} onChange={setHiraganaVisible} />
  );
  return (
    <ExerciseFrame title="Lückentext" eyebrow="Leseverstehen" meta={<><Globe size={14} aria-hidden="true" />{getLanguage(targetLanguage).label}</>} className="c-exercise-frame--cloze" settings={settings} round={round} backTo={backTo}>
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

export default function FindMissingWordExercise({ exercises = [], groups, targetLanguage = "es", onRoundComplete }) {
  return (
    <ExerciseSelection
      title="Lückentext"
      exerciseType="missingWord"
      items={exercises}
      groups={groups}
      targetLanguage={targetLanguage}
      difficultyDescriptions={{
        beginner: `Kurze Texte mit 3 Lücken und je 2 einfachen Wörtern zur Auswahl.${targetLanguage === "ja" ? " Ohne Kanji – nur Hiragana und Katakana." : ""}`,
        medium: "Längere Texte mit 4 Lücken und je 3 Wörtern zur Auswahl.",
        hard: "Anspruchsvolle Texte mit 6 Lücken und je 4 ähnlichen Wörtern oder Wortformen zur Auswahl.",
      }}
    >
      {(selectedItems, selectionHref, settings) => (
        <ClozeRound
          key={selectionHref}
          targetLanguage={targetLanguage}
          showHiragana={settings.showHiragana}
          exercises={selectedItems}
          backTo={selectionHref}
          onRoundComplete={onRoundComplete}
        />
      )}
    </ExerciseSelection>
  );
}
