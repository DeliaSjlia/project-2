# FormControl and ControlGroup

Import both components from `src/components/ui`. Shared styles are included through
the global SCSS entry point. `FormControl` uses a native input with a visible label.

- `type`: `"checkbox"` (default) or `"radio"`.
- `appearance`: `"default"` (default), `"select-grid"` for selectable tiles, or
  `"switch"` for a checkbox with switch semantics.
- `label`: visible text or React content, required.
- `description`: optional helper text associated with the input.
- `className`: applies to the wrapper; `id`: applies to the input (generated if omitted).

Native input props such as `checked`, `defaultChecked`, `onChange`, `disabled`,
`required`, `name`, `value`, `form`, `ref` and `aria-*` are passed directly to
`FormControl`. Internally these are collected as `nativeInputProps`. Change handlers
receive the native React change event. Use controlled state or an uncontrolled
default, and keep switch labels stable when their value changes.

```jsx
import FormControl from "./ui/FormControl";
import ControlGroup from "./ui/ControlGroup";

<FormControl
  type="checkbox"
  label="Akzente ignorieren"
  checked={ignoreAccents}
  onChange={(event) => setIgnoreAccents(event.target.checked)}
/>

<FormControl
  type="checkbox"
  appearance="switch"
  label="Lesung in Hiragana anzeigen"
  checked={showHiragana}
  onChange={(event) => setShowHiragana(event.target.checked)}
/>

<ControlGroup legend="Übersetzungsrichtung" layout="grid">
  {directions.map((option) => (
    <FormControl
      key={option.value}
      type="radio"
      appearance="select-grid"
      name="direction"
      value={option.value}
      label={option.label}
      checked={direction === option.value}
      onChange={(event) => setDirection(event.target.value)}
    />
  ))}
</ControlGroup>
```

`ControlGroup` renders a native `fieldset` and a required visible `legend` around
its children. It supports an optional `description`, `layout="inline"` (default)
or `layout="stack"` for a vertical list or `layout="grid"` for tiles, and native
fieldset props such as `disabled`, `form` and `aria-*`.
Set a shared, group-specific `name` on related radio controls. Input state and
handlers belong to each `FormControl`; the group provides structure and layout.
Checkboxes can use the same grid appearance for multiple selections.

Labels and helper text use generated or supplied IDs; descriptions are combined
with an existing `aria-describedby`. Native inputs retain form submission,
Tab/Space interaction, radio arrow-key navigation and fieldset disabling. Switches
use `type="checkbox"` and `role="switch"` without a separate `aria-checked`.

Styles include a minimum 44px label target at the default root font size, focus
outlines, checked indicators, theme colors, reduced motion and native controls in
Windows forced-colors mode. Language and difficulty selection use the shared grid
appearance; exercise topics use default checkboxes stacked vertically without tile
borders or backgrounds. Difficulty choices stay on the page until the user presses
Weiter, which is disabled until an available difficulty is selected.
Selected grid tiles show a Lucide checkmark centered on the right. Its visibility
follows the native input's checked state, including when another radio is selected.

In Japanese exercise rounds, the reading switch is shown for tasks containing
Kanji. Changing it does not reset answers or progress; the setting persists across
subsequent questions and repeat rounds. In Lückentext it toggles between visible
`ruby` readings and hover/focus/tap help. Dropdown readings stay visible in both
modes. Kana-only tasks hide the switch.
