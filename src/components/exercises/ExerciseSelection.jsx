import { useId, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import Button from "../ui/Button.jsx";
import FormControl from "../ui/FormControl";
import ControlGroup from "../ui/ControlGroup";
import { learningDifficulties } from "../../data/learningDifficulties";
import { getAvailableGroups, getSelectedGroupItems } from "../../utils/learningGroups";
import { getLanguage } from "../../data/languages";
import { defaultHiraganaHelp, hasKanjiContent } from "../../utils/japaneseReading";
import JapaneseReadingSettings from "./JapaneseReadingSettings";
import { getExerciseHref, getExerciseSearch } from "../../utils/exerciseNavigation";
import styles from "./ExerciseSelection.module.css";

function DifficultySelection({ availableGroups, exerciseType, targetLanguage, difficultyDescriptions, ownLevel, ownGroup }) {
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const name = useId();
  const navigate = useNavigate();
  const canContinue = availableGroups.some((group) => group.difficulty === selectedDifficulty);

  function handleSubmit(event) {
    event.preventDefault();
    if (!canContinue) return;
    navigate(getExerciseHref({ exerciseType, targetLanguage, difficulty: selectedDifficulty }));
  }

  return (
    <form className={styles.difficultySelection} onSubmit={handleSubmit}>
      <ControlGroup legend="Wähle eine Schwierigkeit" layout="grid">
        {learningDifficulties.map((entry) => {
          const count = availableGroups.filter((group) => group.difficulty === entry.id).length;
          return (
            <FormControl
              key={entry.id}
              type="radio"
              appearance="select-grid"
              name={name}
              value={entry.id}
              label={`${entry.label} (${count} Gruppen)`}
              description={difficultyDescriptions?.[entry.id]}
              checked={selectedDifficulty === entry.id}
              onChange={(event) => setSelectedDifficulty(event.target.value)}
              disabled={count === 0}
              required
            />
          );
        })}
        {ownGroup && (
          <FormControl
            type="radio"
            appearance="select-grid"
            name={name}
            value={ownLevel.id}
            label={`${ownLevel.label} (${ownGroup.itemCount} ${ownGroup.itemCount === 1 ? "Wort" : "Wörter"})`}
            checked={selectedDifficulty === ownLevel.id}
            onChange={(event) => setSelectedDifficulty(event.target.value)}
            required
          />
        )}
      </ControlGroup>
      {availableGroups.every((group) => group.difficulty === ownLevel?.id) && (
        <p>Es sind noch keine Lerngruppen mit Übungen vorhanden.</p>
      )}
      {ownLevel?.notice}
      <Button type="submit" disabled={!canContinue}>Weiter</Button>
    </form>
  );
}

// ownLevel (optional) adds the user's own content as a level next to the difficulties:
// { id, label, notice, section }. The level is listed only while it has content. The
// notice is shown below the difficulties (e.g. a failed load), the section in place of
// the settings while there is nothing to practise (loading, failed or empty).
export default function ExerciseSelection({ title, exerciseType, items, groups, targetLanguage = "es", allowDirectionSelection = false, allowReadingSelection = true, difficultyDescriptions, ownLevel, children }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedDifficulty = searchParams.get("difficulty");
  const level = [...learningDifficulties, ...(ownLevel ? [ownLevel] : [])]
    .find((entry) => entry.id === requestedDifficulty);
  const difficulty = level?.id ?? null;
  const isOwnLevel = difficulty !== null && difficulty === ownLevel?.id;
  const language = getLanguage(targetLanguage);
  const availableGroups = getAvailableGroups(items, groups, targetLanguage);
  const difficultyGroups = availableGroups.filter((group) => group.difficulty === difficulty);
  const ownGroup = ownLevel && availableGroups.find((group) => group.difficulty === ownLevel.id);
  // Own content is a single group, so there is nothing to choose.
  const selectedGroupIds = isOwnLevel
    ? difficultyGroups.map((group) => group.id)
    : searchParams.getAll("group").filter((id) => difficultyGroups.some((group) => group.id === id));
  const requestedShowHiragana = targetLanguage === "ja" && (
    searchParams.has("hiragana")
      ? searchParams.get("hiragana") === "1"
      : defaultHiraganaHelp(difficulty)
  );
  const direction = allowDirectionSelection && searchParams.get("direction") === "reverse"
    ? "reverse"
    : "forward";
  const selectedItems = getSelectedGroupItems(items, groups, difficulty, selectedGroupIds, targetLanguage);
  const readingItems = selectedItems.length > 0
    ? selectedItems
    : getSelectedGroupItems(items, groups, difficulty, difficultyGroups.map((group) => group.id), targetLanguage);
  const canShowHiragana = allowReadingSelection && targetLanguage === "ja" && readingItems.some((item) => item.hiragana && hasKanjiContent(item));
  const showHiragana = allowReadingSelection && requestedShowHiragana;
  const selection = { exerciseType, targetLanguage, difficulty, groupIds: selectedGroupIds, showHiragana, direction };

  function updateSelection(changes) {
    setSearchParams(getExerciseSearch({ ...selection, ...changes }), { replace: true });
  }

  function toggleGroup(id) {
    updateSelection({ groupIds: selectedGroupIds.includes(id)
      ? selectedGroupIds.filter((groupId) => groupId !== id)
      : [...selectedGroupIds, id] });
  }

  if (searchParams.get("practice") === "1" && selectedItems.length > 0) {
    return children(selectedItems, getExerciseHref(selection), { showHiragana, direction });
  }

  return (
    <section aria-label={`${title} auswählen`}>
      <Button
        variant="text"
        icon={<ArrowLeft />}
        to={getExerciseHref({ exerciseType: difficulty === null ? undefined : exerciseType, targetLanguage })}
      >
        Zurück
      </Button>
      <h2>{title} · {language.label}</h2>
      {difficulty === null ? (
        <DifficultySelection
          key={`${targetLanguage}:${exerciseType}`}
          availableGroups={availableGroups}
          exerciseType={exerciseType}
          targetLanguage={targetLanguage}
          difficultyDescriptions={difficultyDescriptions}
          ownLevel={ownLevel}
          ownGroup={ownGroup}
        />
      ) : isOwnLevel && selectedItems.length === 0 ? (
        ownLevel.section
      ) : (
        <>
          {isOwnLevel ? (
            <h3>{level.label}</h3>
          ) : (
            <>
              <h3>{level.label}: Wähle deine Themengruppen</h3>
              <p>Du übst alle Inhalte der ausgewählten Gruppen.</p>
              <button type="button" onClick={() => updateSelection({ groupIds: difficultyGroups.map((group) => group.id) })}>
                Alle Gruppen auswählen
              </button>
              <button type="button" onClick={() => updateSelection({ groupIds: [] })}>Auswahl aufheben</button>
              <ControlGroup legend="Themengruppen" layout="stack">
                {difficultyGroups.map((group) => (
                  <FormControl
                    key={group.id}
                    type="checkbox"
                    name="topic"
                    value={group.id}
                    label={`${group.title} (${group.itemCount} Übungen)`}
                    checked={selectedGroupIds.includes(group.id)}
                    onChange={() => toggleGroup(group.id)}
                  />
                ))}
              </ControlGroup>
            </>
          )}
          {allowDirectionSelection && (
            <ControlGroup legend="Übersetzungsrichtung">
              {[
                { value: "forward", label: `Deutsch → ${language.label}` },
                { value: "reverse", label: `${language.label} → Deutsch` },
              ].map((option) => (
                <FormControl
                  key={option.value}
                  type="radio"
                  name="vocabulary-direction"
                  value={option.value}
                  label={option.label}
                  checked={direction === option.value}
                  onChange={(event) => updateSelection({ direction: event.target.value })}
                />
              ))}
            </ControlGroup>
          )}
          {canShowHiragana && (
            <JapaneseReadingSettings checked={showHiragana} onChange={(value) => updateSelection({ showHiragana: value })} />
          )}
          <p>{selectedItems.length} Übungen ausgewählt</p>
          <Button
            disabled={selectedItems.length === 0}
            to={getExerciseHref({ ...selection, practice: true })}
          >
            Übung starten
          </Button>
        </>
      )}
    </section>
  );
}
