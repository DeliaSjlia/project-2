# Button

Import the shared component from `src/components/ui/Button.jsx`. Its styles are
included by the existing global SCSS entry point.

```jsx
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import Button from "./ui/Button.jsx";

<Button onClick={save}>Speichern</Button>
<Button variant="secondary" onClick={cancel}>Abbrechen</Button>
<Button variant="text" onClick={reset}>Zurücksetzen</Button>
<Button variant="text" icon={<ArrowLeft />} onClick={back}>Zurück</Button>

<Button variant="primary" icon={<Plus />} onClick={add}>Hinzufügen</Button>
<Button variant="primary" icon={<ArrowRight />} iconPosition="end" onClick={next}>Weiter</Button>

<Button
  variant="ghost"
  icon={<X />}
  iconOnly
  aria-label="Schliessen"
  onClick={close}
/>

<Button type="submit" loading={saving}>Speichern</Button>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `"primary"`, `"secondary"`, `"text"`, `"ghost"` | `"primary"` |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` |
| `icon` | React node, such as an SVG element or symbol | None |
| `iconPosition` | `"start"`, `"end"` | `"start"` |
| `iconOnly` | Boolean; square button containing only the icon | `false` |
| `loading` | Boolean; disables activation and displays a spinner | `false` |
| `children` | Visible label | None |
| `type` | Native button type | `"button"` |
| `disabled` | Native disabled state | `false` |

`text` displays an underlined label without a background, border, or horizontal
padding. An optional arrow or icon remains separate from the underline. `ghost`
has no underline or filled background at rest and shows a subtle background on
hover. Use it for controls such as the theme toggle and dialog close buttons.

Primary buttons have a yellow background and dark text in both themes. On hover,
the background becomes lighter and the text slightly darker. Use `primary` for
the main action, such as signing in or submitting a form, and `secondary` for
supporting actions, such as signing out.

Secondary buttons have a transparent background, a 2px border, and semibold
text (weight 600). On hover, the text and border change to the theme's gold/yellow
accent while the background stays transparent. Padding compensates for the thicker
border to keep sizing consistent with primary buttons.

Sizing uses the `--space-unit` scale in `_settings.scss` (`0.25rem`), together
with the shared border-width and font-weight variables. Small, medium, and large
buttons have minimum heights of 9, 10, and 12 spacing units. Their horizontal
insets are 3, 4, and 6 units; the icon gap is 2 units. At the default root font
size, the heights are 36, 40, and 48px.

Vertical padding is calculated as `(height - content size) / 2 - border width`.
Horizontal padding subtracts the border width from the inset. Each variant only
sets its border width, so a thicker border no longer needs a separate padding
correction. The icon and spinner share the text line height (`1.25em`); icon-only
buttons derive both dimensions from the chosen button height. Wrapped labels can
grow vertically, and the rem-based spacing follows the user's root font size.

The component wraps icons in an `aria-hidden` span and manages spacing. Supply an
SVG element directly through `icon`; it inherits the icon slot's dimensions.
Use `currentColor` in the SVG's fill or stroke to match the button text.

Use named imports from `lucide-react` for interface icons. Pass the icon element
directly, for example `icon={<Plus />}`. Lucide's SVG icons inherit the button's
text color, while the button controls their size and spacing. Dialog close buttons
use `X` and back buttons use `ArrowLeft`. Theme switching uses the local `moon.svg`
and `sun.svg` illustrations. Pass an image through the same slot, for example
`icon={<img src={moon} alt="" />}`; the button sizes both SVG elements and images.

An icon-only button requires both an icon and a nonempty `aria-label` or
`aria-labelledby` pointing to an existing label. Missing either throws a descriptive
error. Its `children` are not rendered, and `iconPosition` has no effect.

Keep the label the same while loading. The spinner overlays the existing content
to preserve the button's dimensions; the label stays available to assistive
technology. Loading sets `disabled` and `aria-busy="true"`. When loading ends,
the supplied `disabled` and `aria-busy` values apply again.

Native props such as `onClick`, `form`, `name`, `value`, `command`, `commandfor`,
`aria-*`, `data-*`, and `ref` pass through to the real `<button>`. `className` is
added alongside the component's classes. Choose `type="submit"` explicitly for
form submission.
