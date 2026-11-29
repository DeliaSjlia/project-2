import { ArrowLeft } from "lucide-react";
import Button from "../ui/Button.jsx";
import ExerciseProgress from "./ExerciseProgress";
import ExerciseResults from "./ExerciseResults";

export default function ExerciseFrame({ title, round, onClose, vocabulary = false, children }) {
  return (
    <section aria-label={title}>
      <Button variant="text" icon={<ArrowLeft />} onClick={onClose}>
        Zurück
      </Button>
      <h2>{title}</h2>
      {round.total === 0 ? (
        <p>Es sind noch keine Übungen vorhanden.</p>
      ) : round.isComplete ? (
        <ExerciseResults round={round} vocabulary={vocabulary} />
      ) : (
        <>
          {round.mode === "mistakes" && <p>Du wiederholst die Fehler der letzten Runde.</p>}
          <ExerciseProgress
            currentIndex={round.currentIndex}
            answeredCount={round.answeredCount}
            total={round.total}
          />
          {children}
        </>
      )}
    </section>
  );
}
