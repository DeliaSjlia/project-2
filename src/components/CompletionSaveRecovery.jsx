import Button from "./ui/Button.jsx";
import { CloudUpload, RotateCw } from "lucide-react";
import { getLanguage } from "../data/languages.js";

const exerciseLabels = { vocabulary: "Vokabeln", translation: "Übersetzung", missingWord: "Lückentext" };

export default function CompletionSaveRecovery({ attempts, onRetry }) {
  const unresolved = attempts.filter((entry) => entry.status === "error" || (entry.status === "saving" && entry.retrying));
  if (!unresolved.length) return null;

  return (
    <section className="c-completion-save-recovery" aria-label="Nicht gespeicherter Fortschritt">
      <div className="c-completion-save-recovery__heading">
        <span className="c-completion-save-recovery__icon" aria-hidden="true"><CloudUpload size={20} /></span>
        <div>
          <h2>Nicht gespeicherter Fortschritt</h2>
          <p>Deine Ergebnisse bleiben hier zum erneuten Speichern verfügbar, solange du diese Seite geöffnet lässt.</p>
        </div>
      </div>
      <ul>
        {unresolved.map((entry) => (
          <li key={entry.key}>
            <span>
              {exerciseLabels[entry.summary.exerciseType]} · {getLanguage(entry.summary.targetLanguage).label}
              {" · "}{new Date(entry.summary.completedAt).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <Button icon={<RotateCw />} loading={entry.status === "saving"} onClick={(event) => {
              // The row disappears after success; keep focus on the page.
              if (event.currentTarget === document.activeElement) event.currentTarget.closest("main")?.focus();
              onRetry(entry);
            }}>Erneut speichern</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
