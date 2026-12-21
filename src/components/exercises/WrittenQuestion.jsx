import { useEffect, useId, useRef, useState } from "react";
import { Check, CircleAlert } from "lucide-react";
import Button from "../ui/Button";
import Card from "../ui/Card";
import JapaneseReading from "./JapaneseReading";
import { checkExerciseAnswer } from "../../utils/checkAnswer";

function defaultSolutionText(item) {
  return item.acceptedAnswers[0];
}

export default function WrittenQuestion({ item, result, ignoreAccents, targetLanguage, showHiragana, recordAnswer, next, isLast, renderPrompt, getSolutionText = defaultSolutionText }) {
  const [answer, setAnswer] = useState(result?.answer ?? "");
  const [showHint, setShowHint] = useState(false);
  const questionId = useId();
  const inputId = `${questionId}-answer`;
  const promptId = `${questionId}-prompt`;
  const instructionId = `${questionId}-instruction`;
  const keyboardHintId = `${questionId}-keyboard-hint`;
  const hintId = `${questionId}-hint`;
  const feedbackId = `${questionId}-feedback`;
  const promptRef = useRef(null);
  const composing = useRef(false);
  const checked = result !== null;

  useEffect(() => {
    promptRef.current?.focus();
  }, []);

  function handleCheck(event) {
    event.preventDefault();
    if (!answer.trim() || checked || composing.current) return;
    const correct = checkExerciseAnswer(answer, item, { ignoreAccents, targetLanguage });
    recordAnswer(correct, answer.trim(), { ignoreAccents: targetLanguage !== "ja" && ignoreAccents, targetLanguage });
  }

  return (
    <form className="c-written-question" aria-labelledby={promptId} onSubmit={handleCheck}>
      {renderPrompt({ item, promptId, promptRef, instructionId, targetLanguage, showHiragana })}
      <Card as="div" className="c-written-question__answer-panel">
        <div className="c-written-question__field">
          <label htmlFor={inputId}>Deine Übersetzung</label>
          <textarea
            id={inputId}
            name="answer"
            rows={3}
            lang={targetLanguage}
            placeholder="Schreibe deine Antwort hier …"
            aria-describedby={[keyboardHintId, showHint && item.hint && hintId, checked && feedbackId].filter(Boolean).join(" ")}
            aria-invalid={checked && !result.correct ? true : undefined}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            onCompositionStart={() => { composing.current = true; }}
            onCompositionEnd={() => { composing.current = false; }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
              if ((event.ctrlKey || event.metaKey) && !checked) {
                event.preventDefault();
                event.currentTarget.form.requestSubmit();
              }
            }}
            readOnly={checked}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
          <p id={keyboardHintId} className="u-visually-hidden">
            {checked ? "Deine Antwort wurde geprüft." : "Mit Strg oder Cmd und Enter kannst du deine Antwort prüfen."}
          </p>
          {item.hint && <p id={hintId} className="c-written-question__hint" hidden={!showHint}>{item.hint}</p>}
        </div>

        <div id={feedbackId} className="c-written-question__feedback" data-result={checked ? (result.correct ? "correct" : "incorrect") : undefined} role="status" aria-atomic="true">
          {checked && (
            <>
              <h3>
                {result.correct ? <Check size={20} aria-hidden="true" /> : <CircleAlert size={20} aria-hidden="true" />}
                {result.correct ? "Richtig!" : "Noch nicht richtig."}
              </h3>
              <p>Richtige Schreibweise: <span className="c-written-question__solution" lang={targetLanguage}>{getSolutionText(item)}</span></p>
              <JapaneseReading text={getSolutionText(item)} reading={item.hiragana} visible={targetLanguage === "ja" && showHiragana} />
            </>
          )}
        </div>

        <div className="c-written-question__actions">
          {item.hint && !checked && (
            <Button variant="text" aria-expanded={showHint} aria-controls={hintId} onClick={() => setShowHint((previous) => !previous)}>
              {showHint ? "Tipp ausblenden" : "Tipp anzeigen"}
            </Button>
          )}
          <Button type={checked ? "button" : "submit"} disabled={!checked && !answer.trim()} icon={checked ? undefined : <Check />} iconPosition="end" onClick={checked ? next : undefined}>
            {checked ? (isLast ? "Ergebnis anzeigen" : "Weiter") : "Antwort prüfen"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
