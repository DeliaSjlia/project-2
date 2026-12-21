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

Use `variant="segmented"` for short, mutually exclusive settings such as the
translation direction. It uses the same native radios and labels, including
arrow-key navigation. The selected segment has a thin border and the shared
golden surface gradient. Focus is outlined around the complete segment;
Windows forced-colors mode retains a distinct selected outline. Segments stack
on narrow screens. Styles are in `components/_radio-segmented.scss`.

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

Headings with `tabIndex={-1}` receive programmatic focus when a page step or card
changes. They retain this announcement behaviour without a visible outline,
using the shared heading rule in `base/_accessibility.scss`. Interactive controls
retain their visible keyboard focus indicators.

## Vocabulary cards

`exercises/VocabularyCard` owns reveal state and uses `Card` and `Button` for its
surface and actions. The source word remains visible while the answer opens below
it. The reveal button is removed after opening the answer. Focus moves to the
translation heading without scrolling, so keyboard users can read it and then
Tab to the rating actions. The button label, description and controlled panel use
linked IDs; the translation heading is described by its language label.
Self-rating actions appear after reveal; an answer guard prevents submitting the
same card twice. `Noch unsicher` records an incorrect answer for the existing
repeat-mistakes flow. Card keys reset reveal state for each word and retry round.

All three exercises place `JapaneseReadingSettings` in the shared progress card's
header. Its visible label is `Hiragana`; the info button explains the reading help.
It is enabled for Kanji and
disabled/off for kana-only content while retaining the learner's preference.
`JapaneseReading` supplies Hiragana on the Japanese side in either translation
direction. Changing the preference keeps the current reveal and round state.

Vocabulary `ExerciseFrame` uses `PageIntro` with `variant="compact"` and the existing
`ExerciseProgress` with a card label and native progress element. Newly mounted
words and the results heading receive focus. Card styles are in
`components/_vocabulary-card.scss`. Vocabulary and translation share frame,
progress and results styles in `components/_exercise-frame.scss`. Decorative
gradient surfaces and rings are defined once by `c-card--learning` in `_card.scss`.

## Translation exercises

Translation uses the same `ExerciseFrame`, `PageIntro` and `ExerciseProgress` as
vocabulary. Reading/answer settings are placed in the progress header. The
`TranslationPrompt` renders the source sentence in a learning card;
`WrittenQuestion` owns the native, visibly labelled textarea and feedback panel.
All actions use `Button` variants, with no per-page button colours.

Empty or whitespace-only answers cannot be checked. Enter adds a newline;
Ctrl/Cmd+Enter submits through the native form. Composition events and the
browser's IME flags prevent submission while Japanese text is being composed.
After checking, the answer stays read-only, feedback is announced through a live
status, and the same primary button becomes `Weiter` or `Ergebnis anzeigen`.
Incorrect fields describe their feedback through ARIA and show a dashed border.
Exercises with a real hint provide an accessible `Tipp anzeigen` disclosure.
Japanese readings and accent options retain their existing round behaviour.
Styles are in `components/_written-question.scss`.

## SelectGrid

Decorative flags, exercise illustrations, teaser icons and setup panel icons share
`c-icon-background`, defined once in `components/_icon-background.scss`. It centres
the artwork on the same soft, rounded, borderless background in both themes. The
default size is 3rem with a 1.5rem icon; `c-icon-background--large` uses a 3.5rem
container with 2.5rem artwork for flags and animal/exercise illustrations. Images
use `object-fit: contain` to preserve their proportions. These wrappers remain
`aria-hidden`; the adjacent text labels supply the accessible names.

Use `src/components/ui/SelectGrid` for a controlled, single-selection tile grid.
It builds on `RadioGroup` and the shared radio controls. Language and difficulty
selection use this same component and stylesheet: three columns on desktop,
one column at 52rem and below, with shared borders, padding, selected state and focus.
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
alongside its border and golden gradient; there is no visible radio circle or selection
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

Exercise setup uses `JapaneseReadingSettings` with `variant="row"` for an
additional short explanation and a switch aligned to the right of its label.
The info button sits immediately alongside the switch. Exercise rounds retain
the default compact layout and the same help interaction.

The homepage and exercise setup share `PageIntro`, built on `Card`, for the
eyebrow, main heading, description, optional metadata and decorative artwork.
Pass `titleId` and `titleRef` when the heading names a region and receives focus
after a setup step. Intro styles are in `components/_page-intro.scss`; both pages
use the larger panel radius, surface tokens and `--gradient-gold` background
defined in `base/_settings.scss`.

The setup page reuses `Card` for its topic/settings panels, with layout in
`components/_exercise-selection.scss`. Panel heights stretch
together in the desktop grid and follow their content when stacked. Existing
exercise illustrations are decorative, with empty alternative text. Topic
checkboxes remain plain rows, with bulk actions below them and the primary
action separately below the panels.

Homepage styles are in `pages/_home.scss`. `ExerciseCard` keeps each action as a
real navigation link with the same yellow filled button style and decorative
exercise illustrations. Native language names have matching `lang` attributes.
The two motivational `Teaser` cards follow the exercises, with decorative icons
and vertically centred icon containers. They stack on narrow screens; styles are in
`components/_teaser.scss`.
`LearningStatistics` follows the exercise choices, retaining its guest, loading,
error and cached-data states. Its details button expands a language and exercise
type breakdown, using `aria-expanded`, `aria-controls` and a hidden panel. The
overview retains the bee illustration and uses plain decorative icons in
borderless metrics. All three metrics share the same neutral background and text
colour, and table totals use the same styling as other numeric cells.
The text-style details button is left-aligned above the expandable table.
A single metric
template renders each labelled value and its optional day unit.
The breakdown uses a native table with a caption and scoped column/row headers.
Its final `Gesamt` row sums each exercise type across the displayed languages.
The overall completed-round count remains in the overview above the table.
Its named, keyboard-focusable scroll region keeps horizontal overflow inside the
table on narrow screens, with a visible focus outline and screen-reader guidance.
Flags are shared with `LanguagePicker` through `data/languageFlags.js`.
Card and statistics styles are in `components/_exercise-card.scss` and
`components/_learning-statistics.scss`.

Accessibility references: [WAI switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
and [WAI radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/).
Tooltip reference: [WAI tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)
and [content on hover or focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).
