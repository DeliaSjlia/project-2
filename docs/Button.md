# Button

Import the shared component from `src/components/ui/Button.jsx`. Its styles are
included by the existing global SCSS entry point.

```jsx
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import Button from "./ui/Button.jsx";

<Button onClick={save}>Speichern</Button>
<Button variant="ghost" onClick={cancel}>Abbrechen</Button>
<Button variant="text" onClick={reset}>Zurücksetzen</Button>
<Button variant="text" icon={<ArrowLeft />} to="/login">Zurück</Button>

<Button variant="filled" icon={<Plus />} onClick={add}>Hinzufügen</Button>
<Button variant="filled" icon={<ArrowRight />} iconPosition="end" onClick={next}>Weiter</Button>

<Button
  variant="plain"
  icon={<X />}
  iconOnly
  aria-label="Schliessen"
  onClick={close}
/>

<Button type="submit" loading={saving}>Speichern</Button>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `"filled"`, `"ghost"`, `"plain"`, `"text"` | `"filled"` |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` |
| `icon` | React node, such as an SVG element or symbol | None |
| `iconPosition` | `"start"`, `"end"` | `"start"` |
| `iconOnly` | Boolean; square button containing only the icon | `false` |
| `loading` | Boolean; disables activation and displays a spinner | `false` |
| `children` | Visible label | None |
| `href` | URL; renders a native `<a>` | None |
| `to` | Router destination; renders a React Router `<Link>` with an `href` | None |
| `state` | Route state passed with `to` | None |
| `type` | Native button type; applies only without a destination | `"button"` |
| `disabled` | Disables activation for buttons and links | `false` |

Variants describe appearance and work with both actions and navigation:

- `filled`: yellow background and dark text in both themes; lighter on hover.
- `ghost`: transparent background, 2px border, and semibold text; text and border
  change to the theme accent on hover. This is the former `secondary` appearance.
- `plain`: no border or background at rest, with a subtle background on hover.
  This is the former `ghost` appearance, used by the theme toggle.
- `text`: underlined label without a background, border, or horizontal padding.
  An optional icon stays separate from the underline.

Use `href` for a native link, including external URLs, downloads, and page anchors.
Use `to` for app routes to retain client-side navigation and optional route `state`.
Supply one destination. Both render a real `<a>` with an `href` and support opening
in another tab. Without a destination, the component renders a `<button>`.

```jsx
<Button href="https://example.com" target="_blank" rel="noopener">Website</Button>
<Button to="/login" state={{ email }} variant="text">Zurück zur Anmeldung</Button>
```

Use links for navigation between screens, including exercise back controls.
Exercise, language, difficulty, selected groups, and round settings are represented
in the URL so these links also work after a reload or in another tab. Returning
from a round preserves its selection and settings; reopening a round starts it
again. Controls that submit forms or toggle the interface remain buttons.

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
technology. Loading sets `aria-busy="true"` and blocks activation. Buttons use native `disabled`.
Disabled or loading links use `aria-disabled="true"`, lose their destination and
tab stop, and prevent clicks without calling `onClick`. Their destination returns
when enabled. When loading ends, the supplied `disabled` and `aria-busy` values
apply again.

Native props such as `onClick`, `form`, `name`, `value`, `command`, `commandfor`,
`aria-*`, `data-*`, and `ref` pass through to the rendered element. Use attributes appropriate to
that element; button-only attributes such as `form` belong on action buttons. `className` is
added alongside the component's classes. Choose `type="submit"` explicitly for
form submission.
