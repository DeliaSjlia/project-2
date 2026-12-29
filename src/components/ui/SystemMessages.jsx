import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import Button from "./Button.jsx";
import { autoHideDelay, hidesAutomatically } from "../../utils/systemMessages.js";

const icons = { success: CircleCheck, info: Info, error: CircleAlert };

function SystemMessage({ message, onDismiss }) {
  // Paused while the pointer or the keyboard focus is on the message, so it can be read
  // and its buttons reached; it starts the full time again afterwards.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const autoHide = hidesAutomatically(message);
  const Icon = icons[message.type];

  useEffect(() => {
    if (!autoHide || paused) return undefined;
    const timer = setTimeout(() => onDismiss(message.id), autoHideDelay);
    return () => clearTimeout(timer);
  }, [autoHide, paused, message.id, onDismiss]);

  return (
    <div
      className={`c-system-message c-system-message--${message.type}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <Icon className="c-system-message__icon" aria-hidden="true" />
      <p className="c-system-message__text">{message.text}</p>
      {message.action && (
        <Button
          variant="ghost"
          size="sm"
          className="c-system-message__action"
          onClick={() => {
            onDismiss(message.id);
            message.action.onClick();
          }}
        >
          {message.action.label}
        </Button>
      )}
      <Button
        variant="plain"
        size="sm"
        icon={<X />}
        iconOnly
        aria-label="Meldung schliessen"
        className="c-system-message__close"
        onClick={() => onDismiss(message.id)}
      />
    </div>
  );
}

// Both regions are always in the page: screen readers only announce changes in live
// regions that were there before. Errors interrupt, confirmations wait for a pause.
// The keyboard focus never moves to a message.
export default function SystemMessages({ messages, onDismiss }) {
  const errors = messages.filter((message) => message.type === "error");
  const confirmations = messages.filter((message) => message.type !== "error");

  return (
    <div className="c-system-messages">
      <div aria-live="assertive" className="c-system-messages__group">
        {errors.map((message) => (
          <SystemMessage key={message.key} message={message} onDismiss={onDismiss} />
        ))}
      </div>
      <div aria-live="polite" className="c-system-messages__group">
        {confirmations.map((message) => (
          <SystemMessage key={message.key} message={message} onDismiss={onDismiss} />
        ))}
      </div>
    </div>
  );
}
