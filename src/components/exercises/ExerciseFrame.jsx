import { useId } from "react";
import { ArrowLeft } from "lucide-react";
import Button from "../ui/Button.jsx";
import PageIntro from "../ui/PageIntro";
import ExerciseProgress from "./ExerciseProgress";
import ExerciseResults from "./ExerciseResults";

export default function ExerciseFrame({ title, eyebrow, meta, settings, round, backTo, vocabulary = false, className = "", children }) {
  const titleId = useId();
  const framed = vocabulary || Boolean(eyebrow);
  return (
    <section className={[framed && "c-exercise-frame", className].filter(Boolean).join(" ") || undefined} aria-label={framed ? undefined : title} aria-labelledby={framed ? titleId : undefined}>
      <Button variant="text" icon={<ArrowLeft />} to={backTo}>
        Zurück
      </Button>
      {framed ? (
        <PageIntro
          variant="compact"
          eyebrow={eyebrow ?? "Vokabeltrainer"}
          titleId={titleId}
          title={<>{title}<span className="c-page-intro__accent" aria-hidden="true">.</span></>}
          meta={meta && <span className="c-exercise-frame__meta">{meta}</span>}
        />
      ) : <h2>{title}</h2>}
      {round.total === 0 ? (
        <p>Es sind noch keine Übungen vorhanden.</p>
      ) : round.isComplete ? (
        <ExerciseResults round={round} vocabulary={vocabulary} framed={framed} />
      ) : (
        <>
          {round.mode === "mistakes" && <p>Du wiederholst die Fehler der letzten Runde.</p>}
          <ExerciseProgress
            currentIndex={round.currentIndex}
            answeredCount={round.answeredCount}
            total={round.total}
            vocabulary={vocabulary}
            settings={settings}
          />
          {children}
        </>
      )}
    </section>
  );
}
