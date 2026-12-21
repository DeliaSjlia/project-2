import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, Check, ChevronDown, Clock } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import JapaneseReading from "./JapaneseReading";
import { getLanguage } from "../../data/languages";
import { getVocabularySides } from "../../utils/vocabularyDirection";

function languageLabel(code) {
  return code === "de" ? "Deutsch" : getLanguage(code).label;
}

export default function VocabularyCard({ word, direction, onAnswer, showHiragana }) {
  const [isRevealed, setIsRevealed] = useState(false);
  const cardId = useId();
  const wordId = `${cardId}-word`;
  const languageId = `${cardId}-language`;
  const answerId = `${cardId}-answer`;
  const answerLanguageId = `${cardId}-answer-language`;
  const revealLabelId = `${cardId}-reveal-label`;
  const revealHintId = `${cardId}-reveal-hint`;
  const wordRef = useRef(null);
  const answerRef = useRef(null);
  const answered = useRef(false);
  const { front, back } = getVocabularySides(word, direction);

  useEffect(() => {
    wordRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isRevealed) answerRef.current?.focus({ preventScroll: true });
  }, [isRevealed]);

  function rateAnswer(correct) {
    if (!isRevealed || answered.current) return;
    answered.current = true;
    onAnswer(correct);
  }

  return (
    <>
      <Card className="c-card--learning c-vocabulary-card" aria-labelledby={wordId}>
        <div className="c-vocabulary-card__front">
          <p id={languageId} className="c-vocabulary-card__language">{languageLabel(front.language)}</p>
          <h2 id={wordId} ref={wordRef} tabIndex={-1} lang={front.language} aria-describedby={languageId}>
            {front.text}
          </h2>
          <JapaneseReading text={front.text} reading={front.reading} visible={front.language === "ja" && showHiragana} />
        </div>

        <div id={answerId} hidden={!isRevealed} className="c-vocabulary-card__translation">
          <p id={answerLanguageId} className="c-vocabulary-card__language">{languageLabel(back.language)} · Übersetzung</p>
          <h3 ref={answerRef} tabIndex={-1} aria-describedby={answerLanguageId} className="c-vocabulary-card__answer" lang={back.language}>{back.text}</h3>
          <JapaneseReading text={back.text} reading={back.reading} visible={back.language === "ja" && showHiragana} />
        </div>

        {!isRevealed && (
          <Button
            variant="ghost"
            className="c-vocabulary-card__reveal"
            aria-labelledby={revealLabelId}
            aria-describedby={revealHintId}
            aria-expanded={false}
            aria-controls={answerId}
            onClick={() => setIsRevealed(true)}
          >
            <span className="c-vocabulary-card__reveal-content">
              <span className="c-icon-background" aria-hidden="true"><BookOpen size={24} /></span>
              <span id={revealLabelId} className="c-vocabulary-card__reveal-label">Karte aufdecken <ChevronDown size={16} aria-hidden="true" /></span>
              <span id={revealHintId} className="c-vocabulary-card__hint">Denk zuerst an die Übersetzung.</span>
            </span>
          </Button>
        )}
      </Card>

      {isRevealed && (
        <div className="c-vocabulary-card__actions" role="group" aria-label="Wie sicher warst du bei dieser Übersetzung?">
          <Button variant="ghost" size="lg" icon={<Clock />} onClick={() => rateAnswer(false)}>Noch unsicher</Button>
          <Button variant="ghost" size="lg" icon={<Check />} onClick={() => rateAnswer(true)}>Gewusst</Button>
        </div>
      )}
    </>
  );
}
