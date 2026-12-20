import { useId, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Flame, Trophy } from "lucide-react";
import useLearningStatistics from "../hooks/useLearningStatistics";
import statisticsIllustration from "../assets/illustrations/statistics.svg";
import { languages } from "../data/languages";
import { languageFlags } from "../data/languageFlags";
import { exerciseCards } from "../data/exerciseCards";
import Button from "./ui/Button";
import Card from "./ui/Card";

const metrics = [
  { key: "completedExercises", label: "Abgeschlossene Übungen", icon: BookOpen },
  { key: "currentStreak", label: "Aktuelle Lernserie", icon: Flame, days: true },
  { key: "longestStreak", label: "Längste Lernserie", icon: Trophy, days: true },
];

export default function LearningStatistics({ userId, authLoading }) {
  const statistics = useLearningStatistics(userId);
  const titleId = useId();
  const detailsId = useId();
  const tableCaptionId = `${detailsId}-caption`;
  const tableHintId = `${detailsId}-scroll-hint`;
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const isLoading = authLoading || statistics.isLoading;

  return (
    <Card as="section" className="c-learning-statistics" aria-labelledby={titleId} aria-busy={isLoading}>
      <div className="c-learning-statistics__intro">
        <h2 id={titleId}>Deine Statistik</h2>
        <p>Jede Übung zählt. Entdecke, wie dein Lernfortschritt wächst.</p>
      </div>
      <img
        className="c-learning-statistics__illustration"
        src={statisticsIllustration}
        alt=""
        aria-hidden="true"
        width="192"
        height="144"
      />

      <div className="c-learning-statistics__content">
        {isLoading ? (
          <p role="status">Deine Statistik wird geladen …</p>
        ) : !userId ? (
          <div className="c-learning-statistics__message">
            <p>Melde dich an, um abgeschlossene Übungen und deine Lernserie zu speichern.</p>
            <Button to="/login">Jetzt anmelden</Button>
          </div>
        ) : statistics.error ? (
          <p role="alert">Deine Statistik konnte nicht geladen werden. Bitte lade die Seite erneut.</p>
        ) : (
          <>
            <dl className="c-learning-statistics__metrics">
              {metrics.map(({ key, label, icon: Icon, days }) => (
                <div key={key} className="c-learning-statistics__metric">
                  <dt>
                    <Icon className="illustration" size={24} aria-hidden="true" />
                    <span>{label}</span>
                  </dt>
                  <dd>
                    {statistics[key].toLocaleString("de-CH")}
                    {days && <> <span>{statistics[key] === 1 ? "Tag" : "Tage"}</span></>}
                  </dd>
                </div>
              ))}
            </dl>
            {statistics.completedExercises === 0 && (
              <p>Deine erste abgeschlossene Übung ist der Anfang. Los geht’s!</p>
            )}
            <div className="c-learning-statistics__details-header">
              <Button
                className="c-learning-statistics__details-button"
                variant="text"
                icon={detailsExpanded ? <ChevronUp /> : <ChevronDown />}
                iconPosition="end"
                aria-expanded={detailsExpanded}
                aria-controls={detailsId}
                onClick={() => setDetailsExpanded((expanded) => !expanded)}
              >
                {detailsExpanded ? "Details ausblenden" : "Details anzeigen"}
              </Button>
            </div>
            <div id={detailsId} hidden={!detailsExpanded} className="c-learning-statistics__details">
              {statistics.byLanguage.length === 0 ? (
                <p>Sobald du eine Übung abschliesst, siehst du hier deine Statistik nach Sprache.</p>
              ) : (
                <>
                  <p id={tableHintId} className="u-visually-hidden">Bei Bedarf kannst du die Tabelle mit den Pfeiltasten seitlich verschieben.</p>
                  <div
                    className="c-learning-statistics__table-scroll"
                    role="region"
                    aria-labelledby={tableCaptionId}
                    aria-describedby={tableHintId}
                    tabIndex={0}
                  >
                    <table className="c-learning-statistics__table">
                      <caption id={tableCaptionId} className="u-visually-hidden">Abgeschlossene Übungen nach Sprache und Übungsart</caption>
                      <thead>
                        <tr>
                          <th scope="col">Sprache</th>
                          {exerciseCards.map(({ id, title }) => <th key={id} scope="col">{title}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {statistics.byLanguage.map(({ targetLanguage, byExerciseType }) => (
                          <tr key={targetLanguage}>
                            <th scope="row">
                              <span className="c-learning-statistics__language">
                                {languageFlags[targetLanguage] && (
                                  <span className="c-icon-background" aria-hidden="true">
                                    <img src={languageFlags[targetLanguage]} alt="" width="24" height="24" />
                                  </span>
                                )}
                                {languages.find(({ code }) => code === targetLanguage)?.label ?? targetLanguage}
                              </span>
                            </th>
                            {exerciseCards.map(({ id }) => <td key={id}>{(byExerciseType[id] ?? 0).toLocaleString("de-CH")}</td>)}
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th scope="row">Gesamt</th>
                          {exerciseCards.map(({ id }) => (
                            <td key={id}>
                              {statistics.byLanguage.reduce((total, { byExerciseType }) => total + (byExerciseType[id] ?? 0), 0).toLocaleString("de-CH")}
                            </td>
                          ))}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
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
