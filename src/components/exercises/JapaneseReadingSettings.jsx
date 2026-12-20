import { useId, useLayoutEffect, useReducer, useRef } from "react";
import { Info } from "lucide-react";
import Button from "../ui/Button";
import Toggle from "../ui/Toggle";
import { initialReadingTooltip, isReadingTooltipOpen, readingTooltipReducer } from "../../utils/readingTooltip";

export default function JapaneseReadingSettings({ checked, onChange, disabled = false, variant = "compact" }) {
  const [helpState, dispatchHelp] = useReducer(readingTooltipReducer, initialReadingTooltip);
  const helpRef = useRef(null);
  const tooltipRef = useRef(null);
  const tooltipId = useId();
  const disabledHintId = `${tooltipId}-disabled-hint`;
  const helpOpen = isReadingTooltipOpen(helpState);

  useLayoutEffect(() => {
    if (!helpOpen) return;

    function positionHelp() {
      const tooltip = tooltipRef.current;
      tooltip.style.setProperty("--reading-help-shift", "0px");
      tooltip.dataset.placement = "below";
      const bounds = tooltip.getBoundingClientRect();
      const shift = Math.max(8 - bounds.left, Math.min(0, window.innerWidth - 8 - bounds.right));
      tooltip.style.setProperty("--reading-help-shift", `${shift}px`);
      if (bounds.bottom > window.innerHeight - 8 && helpRef.current.getBoundingClientRect().top >= bounds.height + 8) {
        tooltip.dataset.placement = "above";
      }
    }

    function dismissOnEscape(event) {
      if (event.key === "Escape") dispatchHelp({ type: "dismiss" });
    }

    function dismissOutside(event) {
      if (!helpRef.current.contains(event.target)) dispatchHelp({ type: "dismiss" });
    }

    positionHelp();
    window.addEventListener("resize", positionHelp);
    document.addEventListener("keydown", dismissOnEscape);
    document.addEventListener("pointerdown", dismissOutside);
    return () => {
      window.removeEventListener("resize", positionHelp);
      document.removeEventListener("keydown", dismissOnEscape);
      document.removeEventListener("pointerdown", dismissOutside);
    };
  }, [helpOpen]);

  return (
    <div className={["c-japanese-reading-settings", variant === "row" && "c-japanese-reading-settings--row"].filter(Boolean).join(" ")}>
      <Toggle
        label={variant === "row" ? (
          <span className="c-japanese-reading-settings__label">
            <span>Lesung in Hiragana anzeigen</span>
            <span className="c-japanese-reading-settings__description">Lesehilfe für japanische Wörter</span>
          </span>
        ) : "Lesung in Hiragana anzeigen"}
        checked={checked && !disabled}
        disabled={disabled}
        aria-describedby={disabled ? disabledHintId : undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        ref={helpRef}
        className="c-japanese-reading-settings__help"
        data-open={helpOpen ? "true" : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") dispatchHelp({ type: "enter" });
        }}
        onPointerLeave={() => dispatchHelp({ type: "leave" })}
      >
        <Button
          variant="plain"
          iconOnly
          icon={<Info />}
          className="c-japanese-reading-settings__info"
          aria-label="Informationen zur Hiragana-Lesung"
          aria-describedby={tooltipId}
          aria-controls={tooltipId}
          aria-expanded={helpOpen}
          onFocus={() => dispatchHelp({ type: "focus" })}
          onBlur={() => dispatchHelp({ type: "blur" })}
          onClick={() => dispatchHelp({ type: "toggle" })}
        />
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className="c-japanese-reading-settings__tooltip"
          hidden={!helpOpen}
        >
          Kanji sind japanische Schriftzeichen. Hiragana ist eine japanische Silbenschrift.
          Die Hilfe zeigt die Lesung von Kanji in Hiragana.
          Ohne Kanji ist der Schalter deaktiviert.
        </span>
      </span>
      {disabled && (
        <span id={disabledHintId} className="u-visually-hidden">Ohne Kanji ist der Schalter deaktiviert.</span>
      )}
    </div>
  );
}
