import { Check } from "lucide-react";
import RadioGroup from "./RadioGroup";

export default function SelectGrid({ options, value, className = "", ...props }) {
  return (
    <RadioGroup
      {...props}
      className={["c-select-grid", className].filter(Boolean).join(" ")}
      value={value}
      options={options.map(({ label, icon, description, ...option }) => ({
        ...option,
        label: (
          <span className="c-select-grid__content" data-has-icon={Boolean(icon)}>
            {icon && <span className="c-icon-background c-icon-background--large" aria-hidden="true">{icon}</span>}
            <span className="c-select-grid__text">
              <span className="c-select-grid__title">{label}</span>
              {description && <span className="c-select-grid__description">{description}</span>}
              {(props.disabled || option.disabled) && <span className="c-select-grid__description">Nicht verfügbar</span>}
            </span>
            <span className="c-select-grid__checkmark" aria-hidden="true">
              {value === option.value && <Check size={24} strokeWidth={2.5} />}
            </span>
          </span>
        ),
      }))}
    />
  );
}
