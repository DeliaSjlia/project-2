import { useId } from "react";

export default function ControlGroup({ legend, description, id, layout = "inline", className = "", children, "aria-describedby": describedBy, ...nativeFieldsetProps }) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const descriptionId = description ? `${groupId}-description` : undefined;

  if (legend == null || (typeof legend === "string" && !legend.trim())) {
    throw new Error("A control group requires a visible legend.");
  }

  return (
    <fieldset
      {...nativeFieldsetProps}
      id={groupId}
      className={["c-control-group", `c-control-group--${layout}`, className].filter(Boolean).join(" ")}
      aria-describedby={[describedBy, descriptionId].filter(Boolean).join(" ") || undefined}
    >
      <legend className="c-control-group__legend">{legend}</legend>
      {description && <p id={descriptionId} className="c-control-group__description">{description}</p>}
      <div className="c-control-group__options">{children}</div>
    </fieldset>
  );
}
