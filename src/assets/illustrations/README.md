# Illustrations

These local SVGs replace the platform-dependent emoji used in the exercise
headings and theme toggle. Exercise images are decorative; their headings provide
the labels. The theme button provides its own accessible label.

`statistics.svg` is original project artwork: a bee above growing chart bars,
using the app's honey colours and flat SVG style. It is decorative; actual
learning statistics appear as text alongside it.

Intended set: Microsoft Fluent Emoji, Flat style.

| Local file | Upstream artwork |
| --- | --- |
| `honey-pot.svg` | `assets/Honey pot/Flat/honey_pot_flat.svg` |
| `cherry-blossom.svg` | `assets/Cherry blossom/Flat/cherry_blossom_flat.svg` |
| `sunflower.svg` | `assets/Sunflower/Flat/sunflower_flat.svg` |
| `sun.svg` | `assets/Sun/Flat/sun_flat.svg` |
| `moon.svg` | `assets/Crescent moon/Flat/crescent_moon_flat.svg` |
| `snake.svg` | `assets/Snake/Flat/snake_flat.svg` |
| `crocodile.svg` | `assets/Crocodile/Flat/crocodile_flat.svg` |
| `dragon.svg` | `assets/Dragon/Flat/dragon_flat.svg` |

Source: https://github.com/microsoft/fluentui-emoji

Browse the Flat collection visually at
https://icones.js.org/collection/fluent-emoji-flat. Search for an emoji, then copy
or download its SVG. Use the Flat style to match the existing assets.

The difficulty select grid uses the snake for Beginner, crocodile for Medium and dragon
for Hard. Its illustrations and selection checkmark are vertically centred
beside the complete tile text.

The language select grid uses the user-provided `spanish-flag.svg`,
`italian-flag.svg` and `japan-flag.svg` files as supplied.

The MIT licence is kept in
`public/third-party-licenses/fluent-emoji-LICENSE.txt`. Vite copies this directory
into the production output so the notice accompanies the distributed artwork.

SVGs may be exported through Svg/icons Library with different intrinsic dimensions
or optimized markup. CSS controls the display size: `.illustration` shares one
size for exercise headings, and the button's icon slot sizes the theme images.
