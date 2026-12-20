import { useId, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import useLearningStatistics from "../hooks/useLearningStatistics";
import statisticsIllustration from "../assets/illustrations/statistics.svg";
import { languages } from "../data/languages";
import { exerciseCards } from "../data/exerciseCards";
import Button from "./ui/Button";
import Card from "./ui/Card";
import styles from "./LearningStatistics.module.css";

export default function LearningStatistics({ userId, authLoading }) {
  const statistics = useLearningStatistics(userId);
  const titleId = useId();
  const detailsId = useId();
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const isLoading = authLoading || statistics.isLoading;

  return (
    <Card as="section" className={styles.statistics} aria-labelledby={titleId} aria-busy={isLoading}>
      <div className={styles.intro}>
        <h2 id={titleId}>Deine Statistik</h2>
        <p>Jede Übung zählt. Entdecke, wie dein Lernfortschritt wächst.</p>
      </div>
      <img
        className={styles.illustration}
        src={statisticsIllustration}
        alt=""
        aria-hidden="true"
        width="192"
        height="144"
      />

      <div className={styles.content}>
        {isLoading ? (
          <p role="status">Deine Statistik wird geladen …</p>
        ) : !userId ? (
          <div className={styles.message}>
            <p>Melde dich an, um abgeschlossene Übungen und deine Lernserie zu speichern.</p>
            <Button to="/login">Jetzt anmelden</Button>
          </div>
        ) : statistics.error ? (
          <p role="alert">Deine Statistik konnte nicht geladen werden. Bitte lade die Seite erneut.</p>
        ) : (
          <>
            <dl className={styles.metrics}>
              <div className={styles.metric}>
                <dt>Abgeschlossene Übungen</dt>
                <dd>{statistics.completedExercises.toLocaleString("de-CH")}</dd>
              </div>
              <div className={styles.metric}>
                <dt>Aktuelle Lernserie</dt>
                <dd>{statistics.currentStreak.toLocaleString("de-CH")} <span>{statistics.currentStreak === 1 ? "Tag" : "Tage"}</span></dd>
              </div>
              <div className={styles.metric}>
                <dt>Längste Lernserie</dt>
                <dd>{statistics.longestStreak.toLocaleString("de-CH")} <span>{statistics.longestStreak === 1 ? "Tag" : "Tage"}</span></dd>
              </div>
            </dl>
            {statistics.completedExercises === 0 && (
              <p>Deine erste abgeschlossene Übung ist der Anfang. Los geht’s!</p>
            )}
            <Button
              className={styles.detailsButton}
              variant="ghost"
              icon={detailsExpanded ? <ChevronUp /> : <ChevronDown />}
              iconPosition="end"
              aria-expanded={detailsExpanded}
              aria-controls={detailsId}
              onClick={() => setDetailsExpanded((expanded) => !expanded)}
            >
              {detailsExpanded ? "Details ausblenden" : "Details anzeigen"}
            </Button>
            <div id={detailsId} hidden={!detailsExpanded} className={styles.details}>
              <h3>Deine Übungen nach Sprache</h3>
              {statistics.byLanguage.length === 0 ? (
                <p>Sobald du eine Übung abschliesst, siehst du hier deine Statistik nach Sprache.</p>
              ) : (
                <div className={styles.languageGrid}>
                  {statistics.byLanguage.map(({ targetLanguage, completedExercises, byExerciseType }) => (
                    <Card key={targetLanguage}>
                      <h4>{languages.find(({ code }) => code === targetLanguage)?.label ?? targetLanguage}</h4>
                      <p>
                        <strong>{completedExercises.toLocaleString("de-CH")}</strong>{" "}
                        {completedExercises === 1 ? "abgeschlossene Übung" : "abgeschlossene Übungen"}
                      </p>
                      <dl className={styles.exerciseTypes}>
                        {exerciseCards.map(({ id, title }) => (
                          <div key={id}>
                            <dt>{title}</dt>
                            <dd>{(byExerciseType[id] ?? 0).toLocaleString("de-CH")}</dd>
                          </div>
                        ))}
                      </dl>
                    </Card>
                  ))}
                </div>
              )}
            </div>
            {statistics.fromCache && (
              <p role="status">Zwischengespeicherte Statistik. Die Bestätigung vom Server steht noch aus.</p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
