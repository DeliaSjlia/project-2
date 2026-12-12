import WrittenExercise from "./exercises/WrittenExercise";
import ExerciseSelection from "./exercises/ExerciseSelection";
import { mockLearningGroups } from "../data/mockLearningGroups";
import { getLanguage } from "../data/languages";

function renderPrompt({ item, input, inputId, targetLanguage }) {
  return (
    <>
      <h3>{getLanguage(targetLanguage).translationInstruction}</h3>
      <p lang="de">{item.prompt}</p>
      <label htmlFor={inputId}>Deine Übersetzung</label>
      {input}
    </>
  );
}

export default function TranslationExercise({ exercises = [], groups = mockLearningGroups, targetLanguage = "es", onRoundComplete }) {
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
          renderPrompt={renderPrompt}
        />
      )}
    </ExerciseSelection>
  );
}
