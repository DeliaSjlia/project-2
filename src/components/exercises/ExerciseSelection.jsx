import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ArrowLeft, Layers, SlidersHorizontal } from "lucide-react";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";
import PageIntro from "../ui/PageIntro.jsx";
import Checkbox from "../ui/Checkbox";
import RadioGroup from "../ui/RadioGroup";
import SelectGrid from "../ui/SelectGrid";
import { learningDifficulties } from "../../data/learningDifficulties";
import { exerciseCards } from "../../data/exerciseCards";
import { getAvailableGroups, getSelectedGroupItems } from "../../utils/learningGroups";
import { getLanguage } from "../../data/languages";
import { defaultHiraganaHelp, hasKanjiContent } from "../../utils/japaneseReading";
import JapaneseReadingSettings from "./JapaneseReadingSettings";
import { getExerciseHref, getExerciseSearch } from "../../utils/exerciseNavigation";
import snake from "../../assets/illustrations/snake.svg";
import crocodile from "../../assets/illustrations/crocodile.svg";
import dragon from "../../assets/illustrations/dragon.svg";

const difficultyIllustrations = { beginner: snake, medium: crocodile, hard: dragon };
const exerciseLabels = { vocabulary: "Vokabeltrainer", translation: "Satztrainer", missingWord: "Lesetrainer" };

export default function ExerciseSelection({ title, exerciseType, items, groups, targetLanguage = "es", allowDirectionSelection = false, difficultyDescriptions, children }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageId = useId();
  const pageTitleId = `${pageId}-title`;
  const topicsTitleId = `${pageId}-topics`;
  const topicsDescriptionId = `${pageId}-topics-description`;
  const settingsTitleId = `${pageId}-settings`;
  const difficultyHintId = `${pageId}-difficulty-hint`;
  const startHintId = `${pageId}-start-hint`;
  const difficultyGroupName = `${pageId}-difficulty`;
  const headingRef = useRef(null);
  const [pendingDifficulty, setPendingDifficulty] = useState(null);
  const requestedDifficulty = searchParams.get("difficulty");
  const difficulty = learningDifficulties.some((entry) => entry.id === requestedDifficulty)
    ? requestedDifficulty
    : null;
  const language = getLanguage(targetLanguage);
  const exerciseIllustration = exerciseCards.find((entry) => entry.id === exerciseType)?.illustration;
  const availableGroups = getAvailableGroups(items, groups, targetLanguage);
  const difficultyGroups = availableGroups.filter((group) => group.difficulty === difficulty);
  const difficultyLabel = learningDifficulties.find((entry) => entry.id === difficulty)?.label;
  const selectedGroupIds = searchParams.getAll("group")
    .filter((id) => difficultyGroups.some((group) => group.id === id));
  const hasSelectedGroups = selectedGroupIds.length > 0;
  const allGroupsSelected = difficultyGroups.length > 0
    && difficultyGroups.every((group) => selectedGroupIds.includes(group.id));
  const requestedShowHiragana = targetLanguage === "ja" && (
    searchParams.has("hiragana")
      ? searchParams.get("hiragana") === "1"
      : defaultHiraganaHelp(difficulty)
  );
  const direction = allowDirectionSelection && searchParams.get("direction") === "reverse"
    ? "reverse"
    : "forward";
  const selectedItems = getSelectedGroupItems(items, groups, difficulty, selectedGroupIds, targetLanguage);
  const showReadingSettings = targetLanguage === "ja";
  const hasSelectedKanji = selectedItems.some(hasKanjiContent);
  const showHiragana = requestedShowHiragana;
  const selection = { exerciseType, targetLanguage, difficulty, groupIds: selectedGroupIds, showHiragana, direction };
  const hasSettings = allowDirectionSelection || showReadingSettings;
  const isPractising = searchParams.get("practice") === "1" && selectedItems.length > 0;
  const canContinue = learningDifficulties.some((entry) => entry.id === pendingDifficulty)
    && availableGroups.some((group) => group.difficulty === pendingDifficulty);

  // Announce a new setup step without moving focus during topic/settings changes.
  useEffect(() => {
    headingRef.current?.focus();
  }, [difficulty, isPractising]);

  function updateSelection(changes) {
    setSearchParams(getExerciseSearch({ ...selection, ...changes }), { replace: true });
  }

  function toggleGroup(id) {
    updateSelection({ groupIds: selectedGroupIds.includes(id)
      ? selectedGroupIds.filter((groupId) => groupId !== id)
      : [...selectedGroupIds, id] });
  }

  function continueToTopics(event) {
    event.preventDefault();
    if (!canContinue) return;
    setSearchParams(getExerciseSearch({ difficulty: pendingDifficulty }));
  }

  if (isPractising) {
    return children(selectedItems, getExerciseHref(selection), { showHiragana, direction });
  }

  return (
    <section className="c-exercise-selection" aria-labelledby={pageTitleId}>
      <Button
        className="c-exercise-selection__back-link"
        variant="text"
        icon={<ArrowLeft />}
        to={getExerciseHref({ exerciseType: difficulty === null ? undefined : exerciseType, targetLanguage })}
      >
        Zurück
      </Button>
      <PageIntro
        eyebrow={exerciseLabels[exerciseType]}
        titleId={pageTitleId}
        titleRef={headingRef}
        title={<>{title}<span className="c-page-intro__accent" aria-hidden="true">.</span></>}
        description={difficulty === null
          ? `Wähle eine Schwierigkeit und übe ${language.label} in deinem Tempo.`
          : `Wähle deine Themen und übe ${language.label} in deinem Tempo.`}
        meta={
          <>
            <span className="c-exercise-selection__language">{language.label}</span>
            {difficultyLabel && <span className="c-exercise-selection__difficulty">{difficultyLabel}</span>}
          </>
        }
        art={exerciseIllustration && (
          <div className="c-exercise-selection__art">
            <img src={exerciseIllustration} alt="" width="96" height="96" />
          </div>
        )}
      />
      {difficulty === null ? (
        <form className="c-exercise-selection__difficulty-form" onSubmit={continueToTopics}>
          <SelectGrid
            legend="Schwierigkeit auswählen"
            name={difficultyGroupName}
            value={canContinue ? pendingDifficulty : null}
            onChange={(event) => setPendingDifficulty(event.target.value)}
            required
            options={learningDifficulties.map((entry) => ({
              value: entry.id,
              label: entry.label,
              icon: <img src={difficultyIllustrations[entry.id]} alt="" width="40" height="40" />,
              description: difficultyDescriptions?.[entry.id] ?? entry.description,
              disabled: !availableGroups.some((group) => group.difficulty === entry.id),
            }))}
          />
          {availableGroups.length === 0 && <p>Es sind noch keine Lerngruppen mit Übungen vorhanden.</p>}
          <div className="c-exercise-selection__actions">
            {!canContinue && (
              <p id={difficultyHintId} className="u-visually-hidden">Wähle eine Schwierigkeit aus, um fortzufahren.</p>
            )}
            <Button
              className="c-exercise-selection__start"
              type="submit"
              size="lg"
              disabled={!canContinue}
              aria-describedby={!canContinue ? difficultyHintId : undefined}
            >
              Weiter
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="c-exercise-selection__grid" data-has-settings={hasSettings}>
            <Card as="section" className="c-exercise-selection__panel" aria-labelledby={topicsTitleId}>
              <div className="c-exercise-selection__panel-header">
                <span className="c-icon-background" aria-hidden="true"><Layers size={24} /></span>
                <div className="c-exercise-selection__panel-heading">
                  <h2 id={topicsTitleId}>Themengruppen</h2>
                  <p id={topicsDescriptionId}>Du übst alle Inhalte der ausgewählten Gruppen.</p>
                </div>
              </div>
              <fieldset className="c-exercise-selection__topics" aria-describedby={topicsDescriptionId}>
                <legend className="u-visually-hidden">Themengruppen</legend>
                <div className="c-exercise-selection__topic-list">
                  {difficultyGroups.map((group) => (
                    <Checkbox
                      key={group.id}
                      name="topic"
                      value={group.id}
                      label={
                        <span className="c-exercise-selection__topic-text">
                          <span className="c-exercise-selection__topic-title">{group.title}</span>{" "}
                          <span className="c-exercise-selection__topic-count">{group.itemCount} {group.itemCount === 1 ? "Übung" : "Übungen"}</span>
                        </span>
                      }
                      checked={selectedGroupIds.includes(group.id)}
                      onChange={() => toggleGroup(group.id)}
                    />
                  ))}
                </div>
                {difficultyGroups.length === 0 && <p>Für diese Schwierigkeit sind noch keine Themengruppen verfügbar.</p>}
              </fieldset>
              <div className="c-exercise-selection__bulk-actions">
                <Button
                  variant="text"
                  className="c-exercise-selection__bulk-action"
                  disabled={difficultyGroups.length === 0 || allGroupsSelected}
                  onClick={() => updateSelection({ groupIds: difficultyGroups.map((group) => group.id) })}
                >
                  Alle Gruppen auswählen
                </Button>
                <Button
                  variant="text"
                  className="c-exercise-selection__bulk-action"
                  disabled={!hasSelectedGroups}
                  onClick={() => updateSelection({ groupIds: [] })}
                >
                  Auswahl aufheben
                </Button>
              </div>
            </Card>
            {hasSettings && (
              <Card as="section" className="c-exercise-selection__panel c-exercise-selection__settings" aria-labelledby={settingsTitleId}>
                <div className="c-exercise-selection__panel-header">
                  <span className="c-icon-background" aria-hidden="true"><SlidersHorizontal size={24} /></span>
                  <div className="c-exercise-selection__panel-heading">
                    <h2 id={settingsTitleId}>Einstellungen</h2>
                    <p>Passe die Übung an dich an.</p>
                  </div>
                </div>
                {allowDirectionSelection && (
                  <RadioGroup
                    variant="segmented"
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
                {showReadingSettings && (
                  <JapaneseReadingSettings
                    variant="row"
                    checked={showHiragana}
                    disabled={!hasSelectedKanji}
                    onChange={(value) => updateSelection({ showHiragana: value })}
                  />
                )}
              </Card>
            )}
          </div>
          <div className="c-exercise-selection__actions">
            <div className="u-visually-hidden">
              <p role="status" aria-atomic="true">
                {selectedItems.length} {selectedItems.length === 1 ? "Übung ausgewählt" : "Übungen ausgewählt"}
              </p>
              {selectedItems.length === 0 && (
                <p id={startHintId} className="c-exercise-selection__hint">Wähle mindestens eine Themengruppe aus, um zu starten.</p>
              )}
            </div>
            <Button
              className="c-exercise-selection__start"
              size="lg"
              disabled={selectedItems.length === 0}
              aria-describedby={selectedItems.length === 0 ? startHintId : undefined}
              to={getExerciseHref({ ...selection, practice: true })}
            >
              Übung starten
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
