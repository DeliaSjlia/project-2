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

`u-visually-hidden` hides helper text visually while keeping it available to
screen readers. It is defined in `base/_accessibility.scss`. Use descriptive ID
variables such as `topicsDescriptionId` for `id` and ARIA references; React's
`useId()` keeps the underlying values unique across component instances.

## SelectGrid

Use `src/components/ui/SelectGrid` for a controlled, single-selection tile grid.
It builds on `RadioGroup` and the shared radio controls. Language and difficulty
selection use this same component and stylesheet: three columns on desktop,
one column below 600px, with shared borders, padding, selected state and focus.
Styles are in `src/assets/styles/components/_select-grid.scss` and loaded through
`main.scss`. The control uses `c-select-grid` and its BEM element classes.

```jsx
<SelectGrid
  legend="Schwierigkeit auswählen"
  value={difficulty}
  onChange={(event) => setDifficulty(event.target.value)}
  required
  options={[
    { value: "beginner", label: "Beginner", description: "Einfache Aufgaben" },
    { value: "medium", label: "Medium" },
    { value: "hard", label: "Hard", disabled: true },
  ]}
/>
```

Options may include a decorative `icon` (including a local SVG image) and a
`description`. The illustration on the left and checkmark on the right are
vertically centred alongside the complete text block. The whole tile is
the input label. The native radio is visually hidden and retains keyboard and
screen-reader behaviour. A decorative Lucide `Check` marks the selected tile,
alongside its border and background; there is no visible radio circle or selection
text. Unavailable options retain a visible text label. Selecting an option does not navigate. Place the
separate continuation button below the grid on the page background.

In Japanese exercise setup and rounds, the reading toggle stays visible. It is
disabled when no topics are selected or the selected tasks/current task contain
no Kanji. While unavailable it displays off, and its previous preference is kept
for content with Kanji. The info button stays enabled and explains this state.
It can be changed without resetting answers or progress;
the choice is kept for subsequent questions and repeat rounds. In Lückentext,
turning it on shows readings using `ruby`; turning it off restores hover/focus/tap
help. Dropdown readings stay visible in both modes. The reading setting also
carries from Japanese cloze setup into the round.

The separate info button explains Kanji, Hiragana and the reading setting. Its
tooltip opens on hover or keyboard focus; click/tap pins it and a second click
closes it. Escape and outside pointer presses dismiss it without toggling the
setting. The pointer can move onto the tooltip, which has no timeout. Focus
remains on the info button, and `aria-describedby` connects it to the explanation.
The same tested interaction reducer is used for Japanese word reading help.
Styles are in `components/_japanese-reading-settings.scss`.

Accessibility references: [WAI switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
and [WAI radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/).
Tooltip reference: [WAI tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)
and [content on hover or focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).
