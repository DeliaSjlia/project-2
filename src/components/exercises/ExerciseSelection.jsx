import { useEffect, useId, useRef } from "react";
import { useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";
import Checkbox from "../ui/Checkbox";
import RadioGroup from "../ui/RadioGroup";
import { learningDifficulties } from "../../data/learningDifficulties";
import { getAvailableGroups, getSelectedGroupItems } from "../../utils/learningGroups";
import { getLanguage } from "../../data/languages";
import { defaultHiraganaHelp, hasKanjiContent } from "../../utils/japaneseReading";
import JapaneseReadingSettings from "./JapaneseReadingSettings";
import { getExerciseHref, getExerciseSearch } from "../../utils/exerciseNavigation";
import styles from "./ExerciseSelection.module.css";

export default function ExerciseSelection({ title, exerciseType, items, groups, targetLanguage = "es", allowDirectionSelection = false, allowReadingSelection = true, difficultyDescriptions, children }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageId = useId();
  const headingRef = useRef(null);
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
  const hasSettings = allowDirectionSelection || canShowHiragana;
  const isPractising = searchParams.get("practice") === "1" && selectedItems.length > 0;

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

  if (isPractising) {
    return children(selectedItems, getExerciseHref(selection), { showHiragana, direction });
  }

  return (
    <section className={styles.page} aria-labelledby={`${pageId}-title`}>
      <Button
        className={styles.backLink}
        variant="text"
        icon={<ArrowLeft />}
        to={getExerciseHref({ exerciseType: difficulty === null ? undefined : exerciseType, targetLanguage })}
      >
        Zurück
      </Button>
      <div className={styles.header}>
        <h1 id={`${pageId}-title`} ref={headingRef} tabIndex={-1}>{title} · {language.label}</h1>
        {difficulty === null ? (
          <p>Wähle eine Schwierigkeit und finde die passenden Themen für dich.</p>
        ) : (
          <div className={styles.subtitle}>
            <span className={styles.badge}>{difficultyLabel}</span>
            <p>Wähle deine Themengruppen.</p>
          </div>
        )}
      </div>
      {difficulty === null ? (
        <>
          <div className={styles.difficultyGrid}>
            {learningDifficulties.map((entry, index) => {
              const count = availableGroups.filter((group) => group.difficulty === entry.id).length;
              const cardId = `${pageId}-${entry.id}`;
              return (
                <Card key={entry.id} className={styles.difficultyCard} aria-labelledby={`${cardId}-title`}>
                  <span className={styles.difficultyNumber} aria-hidden="true">{index + 1}</span>
                  <h2 id={`${cardId}-title`}>{entry.label}</h2>
                  <p id={`${cardId}-description`}>{difficultyDescriptions?.[entry.id] ?? entry.description}</p>
                  <p id={`${cardId}-count`} className={styles.hint}>
                    {count === 0 ? "Noch keine Themengruppen verfügbar" : `${count} ${count === 1 ? "Themengruppe" : "Themengruppen"}`}
                  </p>
                  <Button
                    className={styles.difficultyAction}
                    variant="ghost"
                    icon={<ArrowRight />}
                    iconPosition="end"
                    disabled={count === 0}
                    aria-describedby={`${cardId}-description ${cardId}-count`}
                    to={getExerciseHref({ exerciseType, targetLanguage, difficulty: entry.id })}
                  >
                    {entry.label} wählen
                  </Button>
                </Card>
              );
            })}
          </div>
          {availableGroups.length === 0 && <p>Es sind noch keine Lerngruppen mit Übungen vorhanden.</p>}
        </>
      ) : (
        <>
          <div className={styles.setupGrid} data-has-settings={hasSettings}>
            <Card as="section" className={styles.panel} aria-labelledby={`${pageId}-topics`}>
              <div className={styles.panelHeader}>
                <h2 id={`${pageId}-topics`}>Themengruppen</h2>
                <p id={`${pageId}-topics-description`}>Du übst alle Inhalte der ausgewählten Gruppen.</p>
              </div>
              <div className={styles.bulkActions}>
                <Button
                  variant="text"
                  className={styles.touchTarget}
                  disabled={difficultyGroups.length === 0}
                  onClick={() => updateSelection({ groupIds: difficultyGroups.map((group) => group.id) })}
                >
                  Alle Gruppen auswählen
                </Button>
                <Button
                  variant="text"
                  className={styles.touchTarget}
                  disabled={difficultyGroups.length === 0}
                  onClick={() => updateSelection({ groupIds: [] })}
                >
                  Auswahl aufheben
                </Button>
              </div>
              <fieldset className={styles.topics} aria-describedby={`${pageId}-topics-description`}>
                <legend className={styles.srOnly}>Themengruppen</legend>
                <div className={styles.topicList}>
                  {difficultyGroups.map((group) => (
                    <Checkbox
                      key={group.id}
                      className={styles.topic}
                      name="topic"
                      value={group.id}
                      label={
                        <span className={styles.topicText}>
                          <span className={styles.topicTitle}>{group.title}</span>{" "}
                          <span className={styles.topicCount}>{group.itemCount} {group.itemCount === 1 ? "Übung" : "Übungen"}</span>
                        </span>
                      }
                      checked={selectedGroupIds.includes(group.id)}
                      onChange={() => toggleGroup(group.id)}
                    />
                  ))}
                </div>
                {difficultyGroups.length === 0 && <p>Für diese Schwierigkeit sind noch keine Themengruppen verfügbar.</p>}
              </fieldset>
            </Card>
            {hasSettings && (
              <Card as="section" className={`${styles.panel} ${styles.settings}`} aria-labelledby={`${pageId}-settings`}>
                <h2 id={`${pageId}-settings`}>Einstellungen</h2>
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
              </Card>
            )}
          </div>
          <div className={styles.startBar}>
            <div className={styles.selectionSummary}>
              <p role="status" aria-atomic="true" className={styles.selectionCount}>
                {selectedItems.length} {selectedItems.length === 1 ? "Übung ausgewählt" : "Übungen ausgewählt"}
              </p>
              {selectedItems.length === 0 && (
                <p id={`${pageId}-start-hint`} className={styles.hint}>Wähle mindestens eine Themengruppe aus, um zu starten.</p>
              )}
            </div>
            <Button
              className={styles.startAction}
              size="lg"
              icon={<ArrowRight />}
              iconPosition="end"
              disabled={selectedItems.length === 0}
              aria-describedby={selectedItems.length === 0 ? `${pageId}-start-hint` : undefined}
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
