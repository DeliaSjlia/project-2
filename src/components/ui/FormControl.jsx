import { useId } from "react";
import { Check } from "lucide-react";

/**
 * Native inputs retain keyboard, form and screen-reader behaviour.
 * @param {Omit<import('react').ComponentPropsWithRef<'input'>, 'type'> & {
 *   type?: 'checkbox' | 'radio',
 *   appearance?: 'default' | 'select-grid' | 'switch',
 *   label: import('react').ReactNode,
 *   description?: import('react').ReactNode,
 * }} props
 */
export default function FormControl({ label, description, id, className = "", type = "checkbox", appearance = "default", "aria-describedby": describedBy, ...nativeInputProps }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-description` : undefined;

  if (label == null || (typeof label === "string" && !label.trim())) {
    throw new Error("A form control requires a visible label.");
  }

  if (!["checkbox", "radio"].includes(type)) {
    throw new Error("FormControl type must be checkbox or radio.");
  }
  if (!["default", "select-grid", "switch"].includes(appearance)) {
    throw new Error("FormControl appearance must be default, select-grid or switch.");
  }
  if (appearance === "switch" && type !== "checkbox") {
    throw new Error("A switch requires type checkbox.");
  }

  return (
    <div className={["c-form-control", `c-form-control--${type}`, `c-form-control--${appearance}`, className].filter(Boolean).join(" ")}>
      <label className="c-form-control__label" htmlFor={inputId}>
        <span className="c-form-control__control">
          <input
            {...nativeInputProps}
            id={inputId}
            type={type}
            role={appearance === "switch" ? "switch" : undefined}
            className="c-form-control__input"
            aria-describedby={[describedBy, descriptionId].filter(Boolean).join(" ") || undefined}
          />
          {appearance === "select-grid" ? (
            <Check className="c-form-control__check" aria-hidden="true" focusable="false" />
          ) : (
            <span className="c-form-control__indicator" aria-hidden="true" />
          )}
        </span>
        <span className="c-form-control__text">{label}</span>
      </label>
      {description && <p id={descriptionId} className="c-form-control__description">{description}</p>}
    </div>
  );
}
