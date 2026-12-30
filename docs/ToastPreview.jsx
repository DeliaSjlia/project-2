import { useCallback, useRef, useState } from "react";
import CompletionSaveNotifications from "../src/components/CompletionSaveNotifications.jsx";
import CompletionSaveRecovery from "../src/components/CompletionSaveRecovery.jsx";
import Button from "../src/components/ui/Button.jsx";
import useCompletionSaveState from "../src/hooks/useCompletionSaveState.js";
import useToast from "../src/hooks/useToast.js";

export default function ToastPreview() {
  const { notify } = useToast();
  const [dark, setDark] = useState(true);
  const failedCompletions = useRef(new Set());
  const savePreviewCompletion = useCallback(async (_userId, summary) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (failedCompletions.current.delete(summary.completionId)) {
      throw Object.assign(new Error("Preview save failure"), { code: "unavailable" });
    }
  }, []);
  const saving = useCompletionSaveState("toast-preview", savePreviewCompletion);

  function showSaveError() {
    const completionId = `preview-${crypto.randomUUID()}`;
    failedCompletions.current.add(completionId);
    saving.onRoundComplete({
      completionId,
      completedAt: new Date().toISOString(),
      exerciseType: "translation",
      targetLanguage: "ja",
      mode: "all",
      total: 3,
      score: 2,
    });
  }

  return (
    <main tabIndex={-1} style={{ display: "grid", alignContent: "start", gap: "1.5rem", paddingTop: "10rem" }}>
      <CompletionSaveNotifications attempts={saving.attempts} />
      <h1>Toast-Vorschau</h1>
      <p>Teste den vollständigen Speicherablauf: Der erste Versuch schlägt nach einer Sekunde fehl. „Erneut speichern“ im Bereich darunter zeigt den Ladezustand und bestätigt anschließend den Erfolg. Die Vorschau verwendet dieselbe Speicherlogik wie die App, schreibt aber keine Daten in dein Dashboard.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        <Button onClick={() => notify({ variant: "success", title: "Fortschritt aktualisiert", description: "Deine Übung zählt jetzt zu deiner Statistik." })}>Erfolg anzeigen</Button>
        <Button variant="ghost" disabled={saving.attempts.some((entry) => entry.status === "saving")} onClick={showSaveError}>Speicherfehler testen</Button>
        <Button variant="ghost" onClick={() => notify({ variant: "warning", title: "Noch nicht gespeichert", description: "Bitte schließe die Seite erst, wenn dein Fortschritt gespeichert ist." })}>Warnung anzeigen</Button>
        <Button variant="ghost" onClick={() => notify({ variant: "info", title: "Gut zu wissen", description: "Du kannst auch ohne Anmeldung üben." })}>Information anzeigen</Button>
      </div>
      <Button variant="text" aria-pressed={dark} onClick={() => {
        document.documentElement.dataset.theme = dark ? "light" : "dark";
        setDark(!dark);
      }}>{dark ? "Helles Design anzeigen" : "Dunkles Design anzeigen"}</Button>
      <CompletionSaveRecovery attempts={saving.attempts} onRetry={saving.retry} />
    </main>
  );
}

