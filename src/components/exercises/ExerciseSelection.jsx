import { useSearchParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import Button from "../ui/Button.jsx";
import Checkbox from "../ui/Checkbox";
import RadioGroup from "../ui/RadioGroup";
import { learningDifficulties } from "../../data/learningDifficulties";
import { getAvailableGroups, getSelectedGroupItems } from "../../utils/learningGroups";
import { getLanguage } from "../../data/languages";
import { defaultHiraganaHelp, hasKanjiContent } from "../../utils/japaneseReading";
import JapaneseReadingSettings from "./JapaneseReadingSettings";
import { getExerciseHref, getExerciseSearch } from "../../utils/exerciseNavigation";

export default function ExerciseSelection({ title, exerciseType, items, groups, targetLanguage = "es", allowDirectionSelection = false, allowReadingSelection = true, difficultyDescriptions, children }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedDifficulty = searchParams.get("difficulty");
  const difficulty = learningDifficulties.some((entry) => entry.id === requestedDifficulty)
    ? requestedDifficulty
    : null;
  const language = getLanguage(targetLanguage);
  const availableGroups = getAvailableGroups(items, groups, targetLanguage);
  const difficultyGroups = availableGroups.filter((group) => group.difficulty === difficulty);
  const difficultyLabel = learningDifficulties.find((entry) => entry.id === difficulty)?.label;
  const selectedGroupIds = searchParams.getAll("group")
    .filter((id) => difficultyGroups.some((group) => group.id === id));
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
  const canShowHiragana = allowReadingSelection && targetLanguage === "ja" && readingItems.some(hasKanjiContent);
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
        <>
          <h3>Wähle eine Schwierigkeit</h3>
          {learningDifficulties.map((entry) => {
            const count = availableGroups.filter((group) => group.difficulty === entry.id).length;
            return (
              <div key={entry.id}>
                <Button
                  variant="plain"
                  disabled={count === 0}
                  to={getExerciseHref({ exerciseType, targetLanguage, difficulty: entry.id })}
                >
                  {entry.label} ({count} Gruppen)
                </Button>
                {difficultyDescriptions?.[entry.id] && <p>{difficultyDescriptions[entry.id]}</p>}
              </div>
            );
          })}
          {availableGroups.length === 0 && <p>Es sind noch keine Lerngruppen mit Übungen vorhanden.</p>}
        </>
      ) : (
        <>
          <h3>{difficultyLabel}: Wähle deine Themengruppen</h3>
          <p>Du übst alle Inhalte der ausgewählten Gruppen.</p>
          <button type="button" onClick={() => updateSelection({ groupIds: difficultyGroups.map((group) => group.id) })}>
            Alle Gruppen auswählen
          </button>
          <button type="button" onClick={() => updateSelection({ groupIds: [] })}>Auswahl aufheben</button>
          <fieldset>
            <legend>Themengruppen</legend>
            {difficultyGroups.map((group) => (
              <Checkbox
                key={group.id}
                name="topic"
                value={group.id}
                label={`${group.title} (${group.itemCount} Übungen)`}
                checked={selectedGroupIds.includes(group.id)}
                onChange={() => toggleGroup(group.id)}
              />
            ))}
          </fieldset>
          {allowDirectionSelection && (
            <RadioGroup
              legend="Übersetzungsrichtung"
              name="vocabulary-direction"
              value={direction}
              onChange={(event) => updateSelection({ direction: event.target.value })}
              options={[
                { value: "forward", label: `Deutsch → ${language.label}` },
                { value: "reverse", label: `${language.label} → Deutsch` },
              ]}
            />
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
