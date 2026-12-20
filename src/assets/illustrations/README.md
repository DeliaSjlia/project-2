# Illustrations

These local SVGs replace the platform-dependent emoji used in the exercise
headings, the own vocabulary card and the theme toggle. Exercise images are decorative; their headings provide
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
| `seedling.svg` | `assets/Seedling/Flat/seedling_flat.svg` |
| `sun.svg` | `assets/Sun/Flat/sun_flat.svg` |
| `moon.svg` | `assets/Crescent moon/Flat/crescent_moon_flat.svg` |

Source: https://github.com/microsoft/fluentui-emoji

The MIT licence is kept in
`public/third-party-licenses/fluent-emoji-LICENSE.txt`. Vite copies this directory
into the production output so the notice accompanies the distributed artwork.

SVGs may be exported through Svg/icons Library with different intrinsic dimensions
or optimized markup. CSS controls the display size: `.illustration` shares one
size for exercise headings, and the button's icon slot sizes the theme images.
