import { useCallback, useEffect, useRef, useState } from "react";
import Toast from "./ui/Toast.jsx";

export default function ToastViewport({ toasts, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  const regionRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const dismiss = useCallback((id) => {
    const region = regionRef.current;
    const cards = [...region.querySelectorAll("[data-toast-id]")];
    const current = cards.find((card) => card.dataset.toastId === id);
    if (current?.contains(document.activeElement)) {
      const next = cards.find((card) => card !== current)?.querySelector(".c-toast__close");
      const previous = returnFocusRef.current;
      // A deliberate dismissal returns focus; incoming messages never take it.
      if (next) next.focus();
      else if (previous?.isConnected) previous.focus();
      else region.focus();
    }
    onDismiss(id);
  }, [onDismiss]);

  return (
    <section
      ref={regionRef}
      className="c-toast-region"
      aria-label="Mitteilungen"
      tabIndex={-1}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) returnFocusRef.current = event.relatedTarget;
        setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <ol className="c-toast-region__list">
        {toasts.map((toast) => (
          <li key={toast.id}><Toast toast={toast} paused={hovered || focused || hidden} onDismiss={dismiss} /></li>
        ))}
      </ol>
    </section>
  );
}
