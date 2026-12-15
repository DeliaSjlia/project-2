import { useId } from "react";

// Native inputs retain keyboard, form and screen-reader behaviour.
export default function ChoiceControl({ label, description, id, className = "", kind, "aria-describedby": describedBy, ...inputProps }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-description` : undefined;

  if (label == null || (typeof label === "string" && !label.trim())) {
    throw new Error("A choice control requires a visible label.");
  }

  return (
    <div className={["c-choice", `c-choice--${kind}`, className].filter(Boolean).join(" ")}>
      <label className="c-choice__label" htmlFor={inputId}>
        <span className="c-choice__control">
          <input
            {...inputProps}
            id={inputId}
            type={kind === "radio" ? "radio" : "checkbox"}
            role={kind === "toggle" ? "switch" : undefined}
            className="c-choice__input"
            aria-describedby={[describedBy, descriptionId].filter(Boolean).join(" ") || undefined}
          />
          <span className="c-choice__indicator" aria-hidden="true" />
        </span>
        <span className="c-choice__text">{label}</span>
      </label>
      {description && <p id={descriptionId} className="c-choice__description">{description}</p>}
    </div>
  );
}
