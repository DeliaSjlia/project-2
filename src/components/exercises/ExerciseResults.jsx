import { useEffect, useRef } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";

export default function ExerciseResults({ round, vocabulary = false, framed = false }) {
  const headingRef = useRef(null);
  const hasFrame = framed || vocabulary;
  const Container = hasFrame ? Card : "div";
  const Heading = hasFrame ? "h2" : "h3";

  useEffect(() => {
    if (hasFrame) headingRef.current?.focus();
  }, [hasFrame]);

  return (
    <Container className={hasFrame ? "c-exercise-results" : undefined}>
      <Heading ref={headingRef} tabIndex={hasFrame ? -1 : undefined}>Runde abgeschlossen!</Heading>
      <p>
        Du hast {round.score} von {round.total}{" "}
        {vocabulary ? "Vokabeln gewusst." : "Aufgaben richtig gelöst."}
      </p>
      <div className={hasFrame ? "c-exercise-results__actions" : undefined}>
        <Button onClick={round.restartAll}>Alle wiederholen</Button>
        {round.mistakeCount > 0 ? (
          <Button variant="ghost" onClick={round.repeatMistakes}>
            {vocabulary ? "Unsichere Karten wiederholen" : "Nur Fehler wiederholen"} ({round.mistakeCount})
          </Button>
        ) : (
          <p>{vocabulary ? "Alle Vokabeln gewusst! ✓" : "Alles richtig! ✓"}</p>
        )}
      </div>
    </Container>
  );
}
