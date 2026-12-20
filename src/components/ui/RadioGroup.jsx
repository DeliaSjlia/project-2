import { useId } from "react";
import RadioButton from "./RadioButton";

export default function RadioGroup({ legend, description, name, id, options, value, defaultValue, onChange, disabled = false, required = false, variant = "default", className = "", "aria-describedby": describedBy, ...props }) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const descriptionId = description ? `${groupId}-description` : undefined;

  if (legend == null || (typeof legend === "string" && !legend.trim())) {
    throw new Error("A radio group requires a visible legend.");
  }

  return (
    <fieldset
      {...props}
      id={groupId}
      className={["c-radio-group", variant === "segmented" && "c-radio-group--segmented", className].filter(Boolean).join(" ")}
      disabled={disabled}
      aria-describedby={[describedBy, descriptionId].filter(Boolean).join(" ") || undefined}
    >
      <legend className="c-radio-group__legend">{legend}</legend>
      {description && <p id={descriptionId} className="c-radio-group__description">{description}</p>}
      <div className="c-radio-group__options">
        {options.map((option, index) => (
          <RadioButton
            key={option.value}
            id={`${groupId}-${index}`}
            name={name ?? groupId}
            value={option.value}
            label={option.label}
            description={option.description}
            disabled={disabled || option.disabled}
            required={required}
            checked={value === undefined ? undefined : value === option.value}
            defaultChecked={value === undefined ? defaultValue === option.value : undefined}
            onChange={onChange}
          />
        ))}
      </div>
    </fieldset>
  );
}
