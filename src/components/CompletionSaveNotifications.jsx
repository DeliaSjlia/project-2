import { useEffect, useRef } from "react";
import useToast from "../hooks/useToast.js";

export default function CompletionSaveNotifications({ attempts }) {
  const { notify, dismiss } = useToast();
  const seen = useRef(new Map());

  useEffect(() => {
    const currentKeys = new Set(attempts.map((entry) => entry.key));
    for (const [key, status] of seen.current) {
      if (!currentKeys.has(key)) {
        dismiss(`completion:${key}`);
        // Signing back in must not replay confirmed successes. Unresolved
        // failures can reappear when their owner returns and needs to retry.
        if (status !== "saved") seen.current.delete(key);
      }
    }

    for (const entry of attempts) {
      const previous = seen.current.get(entry.key);
      if (previous === entry.status) continue;
      seen.current.set(entry.key, entry.status);
      const id = `completion:${entry.key}`;

      if (entry.status === "saved") {
        notify({ id, variant: "success", title: "Fortschritt aktualisiert", description: "Deine Übung zählt jetzt zu deiner Statistik." });
      } else if (entry.status === "error") {
        notify({
          id,
          variant: "error",
          title: "Fortschritt nicht gespeichert",
          description: `${entry.message} Bitte speichere deinen Fortschritt, bevor du die Seite schließt.`,
        });
      } else if (entry.status === "saving" && previous === "error") {
        notify({ id, variant: "info", title: "Fortschritt wird gespeichert", description: "Wir versuchen es erneut …", duration: 0 });
      }
    }
  }, [attempts, notify, dismiss]);

  return null;
}
