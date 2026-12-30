import { useId, useLayoutEffect, useReducer, useRef } from "react";
import { containsKanji, getJapaneseReadingParts } from "../../utils/japaneseReading";
import { initialReadingTooltip, isReadingTooltipOpen, readingTooltipReducer } from "../../utils/readingTooltip";

function ReadingWord({ word, reading }) {
  const [state, dispatch] = useReducer(readingTooltipReducer, initialReadingTooltip);
  const wrapperRef = useRef(null);
  const tooltipRef = useRef(null);
  const tooltipId = useId();
  const open = isReadingTooltipOpen(state);

  useLayoutEffect(() => {
    if (!open) return;

    function positionTooltip() {
      const tooltip = tooltipRef.current;
      tooltip.style.setProperty("--reading-shift", "0px");
      tooltip.dataset.placement = "above";
      const bounds = tooltip.getBoundingClientRect();
      const shift = Math.max(8 - bounds.left, Math.min(0, window.innerWidth - 8 - bounds.right));
      tooltip.style.setProperty("--reading-shift", `${shift}px`);
      if (bounds.top < 8) tooltip.dataset.placement = "below";
    }

    function handleKeyDown(event) {
      // Escape must also dismiss a tooltip opened with the mouse, without focus.
      if (event.key === "Escape") dispatch({ type: "dismiss" });
    }

    function handlePointerDown(event) {
      if (!wrapperRef.current.contains(event.target)) dispatch({ type: "dismiss" });
    }

    positionTooltip();
    window.addEventListener("resize", positionTooltip);
    window.addEventListener("scroll", positionTooltip, true);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("resize", positionTooltip);
      window.removeEventListener("scroll", positionTooltip, true);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  return (
    <span
      ref={wrapperRef}
      className="c-japanese-reading__word"
      data-open={open ? "true" : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") dispatch({ type: "enter" });
      }}
      onPointerLeave={() => dispatch({ type: "leave" })}
    >
      <button
        type="button"
        lang="ja"
        className="c-japanese-reading__trigger"
        aria-describedby={tooltipId}
        onFocus={() => dispatch({ type: "focus" })}
        onBlur={() => dispatch({ type: "blur" })}
        onClick={() => dispatch({ type: "toggle" })}
      >
        {word.split(/([\p{Script=Han}々]+)/u).map((part, index) => containsKanji(part)
          ? <span key={index} className="c-japanese-reading__kanji">{part}</span>
          : part)}
      </button>
      <span ref={tooltipRef} id={tooltipId} role="tooltip" lang="ja" className="c-japanese-reading__tooltip" hidden={!open}>
        {reading}
      </span>
    </span>
  );
}

export default function JapaneseReadingText({ text, readings, showReadings = false }) {
  return getJapaneseReadingParts(text, readings).map((part, index) => {
    if (!part.reading) return part.text;
    if (showReadings) {
      return (
        <ruby key={index} lang="ja" className="c-japanese-reading__ruby">
          <span className="c-japanese-reading__ruby-base">{part.text}</span><rp>（</rp><rt>{part.reading}</rt><rp>）</rp>
        </ruby>
      );
    }
    return <ReadingWord key={index} word={part.text} reading={part.reading} />;
  });
}
