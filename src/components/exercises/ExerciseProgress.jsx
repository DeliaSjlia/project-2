import Card from "../ui/Card";

export default function ExerciseProgress({ currentIndex, answeredCount, total, vocabulary = false, settings }) {
  const label = vocabulary ? "Karte" : "Aufgabe";
  const step = <p>{vocabulary ? <strong>{label} {currentIndex + 1}</strong> : `${label} ${currentIndex + 1}`} von {total}</p>;
  const progress = (
    <progress aria-label={vocabulary ? "Beantwortete Karten" : "Beantwortete Aufgaben"} value={answeredCount} max={total}>
      {answeredCount} von {total} beantwortet
    </progress>
  );
  return (
    <Card as="div" className="c-exercise-progress">
      <div className="c-exercise-progress__heading">{step}{settings}</div>
      {progress}
    </Card>
  );
}
