# Checkbox, Toggle and RadioGroup

Import controls from `src/components/ui`. Their shared styles are included through
the global SCSS entry point. Every control needs a visible label. Labels and helper
text are associated with the native input using IDs; IDs are generated when omitted.

```jsx
import Checkbox from "./ui/Checkbox";
import Toggle from "./ui/Toggle";
import RadioGroup from "./ui/RadioGroup";

<Checkbox
  label="Akzente ignorieren"
  description="Zum Beispiel dias statt días."
  checked={ignoreAccents}
  onChange={(event) => setIgnoreAccents(event.target.checked)}
/>

<Toggle
  label="Lesung in Hiragana anzeigen"
  checked={showHiragana}
  onChange={(event) => setShowHiragana(event.target.checked)}
/>

<RadioGroup
  legend="Übersetzungsrichtung"
  name="direction"
  value={direction}
  onChange={(event) => setDirection(event.target.value)}
  options={[
    { value: "forward", label: "Deutsch → Japanisch" },
    { value: "reverse", label: "Japanisch → Deutsch" },
  ]}
/>
```

Initialize `direction` to `"forward"` to start with one selected direction. The
group uses a native `fieldset` and `legend`; every option shares the same input
name. Without an explicit name, a unique name is generated for each group.

`RadioButton` is also available for custom group layouts. Supply a common `name`
to related radio buttons and place them in a labelled fieldset.

Checkbox, Toggle and RadioButton accept native input props such as `checked`,
`defaultChecked`, `disabled`, `required`, `name`, `value`, `form`, `ref` and `aria-*`.
`className` applies to the control wrapper; `id` applies to the input. Optional
`description` text is combined with a caller's existing `aria-describedby`.
RadioGroup supports controlled `value` or uncontrolled `defaultValue`, a group
description, disabled/required options, and native fieldset props. Individual
options can supply `description` and `disabled`.

Use either controlled state or an uncontrolled default. Change handlers receive
the native React change event. Keep toggle labels unchanged when their value
changes. The Toggle is a native checkbox with `role="switch"`, so checked state
comes from the input and does not need a separate `aria-checked`.

Native inputs provide Tab/Space interaction and arrow-key navigation for radios.
Labels provide a minimum 44px click area at the default root font size. Focus
outlines, a visible check/dot or thumb position, light/dark themes, reduced motion,
and native controls in Windows forced-colors mode are included in the styles.

In Japanese exercise rounds, the reading toggle is shown for tasks containing
Kanji. It can be changed during a round without resetting the answers or progress;
the choice is kept for subsequent questions and repeat rounds. In Lückentext,
turning it on shows readings using `ruby`; turning it off restores hover/focus/tap
help. Dropdown readings stay visible in both modes. Kana-only tasks hide the toggle.

Accessibility references: [WAI switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
and [WAI radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/).
