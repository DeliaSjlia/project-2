import { Languages } from "lucide-react";
import WrittenExercise from "./exercises/WrittenExercise";
import ExerciseSelection from "./exercises/ExerciseSelection";
import Card from "./ui/Card";
import { getLanguage } from "../data/languages";

export function TranslationPrompt({ item, promptId, promptRef, instructionId, targetLanguage }) {
  return (
    <Card as="div" className="c-card--learning c-written-question__prompt" aria-labelledby={promptId}>
      <div className="c-written-question__instruction">
        <span className="c-icon-background" aria-hidden="true"><Languages size={24} /></span>
        <p id={instructionId}>{getLanguage(targetLanguage).translationInstruction}</p>
      </div>
      <h2 id={promptId} ref={promptRef} tabIndex={-1} lang={item.sourceLanguage ?? "de"} aria-describedby={instructionId}>{item.prompt}</h2>
    </Card>
  );
}

export default function TranslationExercise({ exercises = [], groups, targetLanguage = "es", onRoundComplete }) {
  return (
    <ExerciseSelection title="Übersetzung" exerciseType="translation" items={exercises} groups={groups} targetLanguage={targetLanguage}>
      {(selectedItems, selectionHref, settings) => (
        <WrittenExercise
          key={selectionHref}
          title="Übersetzung"
          exerciseType="translation"
          targetLanguage={targetLanguage}
          showHiragana={settings.showHiragana}
          exercises={selectedItems}
          backTo={selectionHref}
          onRoundComplete={onRoundComplete}
          renderPrompt={TranslationPrompt}
        />
      )}
    </ExerciseSelection>
  );
}
