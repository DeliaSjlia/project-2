import { useEffect, useId, useRef } from "react";
import { Check, CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import { createToastTimer } from "../../utils/toast.js";
import Button from "./Button.jsx";

const icons = { success: Check, error: CircleAlert, warning: TriangleAlert, info: Info };

export default function Toast({ toast, paused = false, onDismiss }) {
  const titleId = useId();
  const descriptionId = `${titleId}-description`;
  const timerRef = useRef(null);
  const { id, revision, duration, variant, title, description } = toast;
  const Icon = icons[variant];

  useEffect(() => {
    const timer = createToastTimer(() => onDismiss(id), duration);
    timerRef.current = timer;
    return () => timer.cancel();
  }, [id, revision, duration, onDismiss]);

  useEffect(() => {
    if (paused) timerRef.current.pause();
    else timerRef.current.resume();
  }, [paused, id, revision, duration, onDismiss]);

  return (
    <div className={`c-toast c-toast--${variant}`} role="group" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} data-toast-id={id}>
      <span className="c-toast__icon" aria-hidden="true"><Icon size={20} /></span>
      <div className="c-toast__content">
        <p id={titleId} className="c-toast__title">{title}</p>
        {description && <p id={descriptionId} className="c-toast__description">{description}</p>}
      </div>
      <Button variant="plain" iconOnly icon={<X />} className="c-toast__close" aria-label={`Mitteilung schließen: ${title}`} onClick={() => onDismiss(id)} />
    </div>
  );
}
