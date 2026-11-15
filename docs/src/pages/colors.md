---
layout: docs.njk
tokenTools: true
description: The accent and the roles derived from it, the surface levels, edges, inks and states, and how the default palette is built.
searchTerms: colour color palette surfaces
---

# Colors

Cirth's colours come from a few inputs and the roles derived from them.
When you set `--cirth-primary`, every link, primary button, focus ring and
checked control changes with it; when you set `--cirth-canvas`, every
surface level and the three edge roles change with it. This page lists each role, what it is for, and its
value in the build this site loads. For light and dark and writing a theme
of your own, see [Themes](/themes); for the shipped presets, see
[Presets](/presets).

The accent colour marks actions and the current position. Every other
colour is a surface level, a border, a text colour (ink) or a state.

```css
:root {
  --cirth-primary: #2563eb;
}
```

This is the safest first colour change. Derived hover, border, underline and
focus values continue to follow the input. A hex value is valid; you do not
need to write Cirth's internal colour notation.

{% from "foundation-specimens.njk" import specimens %}

## Roles at a glance

These are the roles that most pages need. Each sample uses its own token,
so the samples follow the scheme and preset chosen in the header. The sections below
explain each family.

{{ specimens(foundations.color, "Colour roles: sample, token and role, value") }}

Where this page prints OKLCH, `L` is perceived lightness, `C` is chroma
and `H` is hue. Cirth uses that colour space to derive related roles while
keeping their visual relationships more predictable.

{% if not measured %}
The measured values on this page are read from `dist/tokens/` when the
site is built, and this build ran without it, so only the token names are
shown.
{% endif %}

## The accent

`--cirth-primary` is the input. These follow it, and you do not normally
set them:

| Token | Role |
| --- | --- |
| `--cirth-primary-text` | The accent as text: links and the current position. Its lightness is held at or under 0.52 in light and at or over 0.72 in dark, then its luminance capped so it reads 4.5:1 on every surface level for any accent. The default's and every preset's text stop at the first step |
| `--cirth-primary-surface` | The fill of a primary button. The accent itself in light; a deeper step in dark, so a white label keeps 4.5:1 |
| `--cirth-primary-border` | The edge of that fill |
| `--cirth-primary-active` | Text while hovered, pressed, focused or current; darker in light, lighter in dark. Its luminance is capped in light and floored in dark, so an outline or ghost label still reads 4.5:1 over its hover and pressed washes, on notices and in dialogs |
| `--cirth-primary-surface-active` | The fill while pressed |
| `--cirth-primary-border-active` | Its edge while pressed |
| `--cirth-primary-underline` | A link's underline: the accent at 50% alpha |
| `--cirth-primary-underline-active` | The underline while its link is active |
| `--cirth-primary-focus` | The focus ring: the accent's text role, opaque |
| `--cirth-primary-on-surface` | The label on the fill |

{% if measured %}
Measured on this build:

| Role | Light | Dark |
| --- | --- | --- |
| `--cirth-primary` | `{{ measured.accent.light.primary.hex }}`, `{{ measured.accent.light.primary.oklch }}` | `{{ measured.accent.dark.primary.hex }}`, `{{ measured.accent.dark.primary.oklch }}` |
| `--cirth-primary-text` | `{{ measured.accent.light.text.hex }}`, `{{ measured.accent.light.text.oklch }}` | `{{ measured.accent.dark.text.hex }}`, `{{ measured.accent.dark.text.oklch }}` |
| `--cirth-primary-surface` | `{{ measured.accent.light.surface.hex }}`, `{{ measured.accent.light.surface.oklch }}` | `{{ measured.accent.dark.surface.hex }}`, `{{ measured.accent.dark.surface.oklch }}` |
| Accent text, lowest contrast on any level | {{ measured.accent.light.textWorst | ratio }} | {{ measured.accent.dark.textWorst | ratio }} |
| Focus ring, lowest contrast on any level | {{ measured.accent.light.focusWorst | ratio }} | {{ measured.accent.dark.focusWorst | ratio }} |
| Label on the fill | {{ measured.accent.light.label | ratio }} | {{ measured.accent.dark.label | ratio }} |
{% endif %}

`--cirth-primary-on-surface` is the one to check when you pick an unusual
accent. It is white by default, which is right for most accents and wrong
for a light one: white text on a pale yellow accent is unreadable. It is a
fixed value, not a derived one, because choosing between light and dark
text is a decision, not a mix of colours. A relative-color
threshold was tested across 936 accents: 10 results missed 4.5:1 and it
chose the worse of black and white in 14 cases, concentrated around
cyan–teal. The exact `contrast-color()` decision is outside Cirth's browser
floor, so the role remains explicit until the platform can choose reliably.

```css
:root {
  --cirth-primary: #fbbf24;             /* a light yellow */
  --cirth-primary-on-surface: #1c1917;  /* so the label stays readable */
}
```

Each name says the role before the state: `text`, `surface`, `border`,
`underline`, `focus` and `on-surface`, with `-active` appended where a
state needs another value. The status families below use the same
vocabulary.

`--cirth-secondary-text` and `--cirth-contrast-text` start the other two
colour groups, which have the same roles. The secondary group is tonal: its fill
is the ink at 9% (14% pressed) with no border, so a secondary button never
looks stronger than the primary one beside it. The contrast group is the
fill with the most contrast. `.secondary` and `.contrast` on a button or a
link choose its colour group; `.outline` and `.ghost` keep the group and
remove the fill. See
[Button](/content/button).

## Surface levels

Four levels, each derived from `--cirth-canvas` with relative colour syntax,
lowest first. The light canvas is nearly white, so the level above it can
only be slightly lighter, and the visible step is to the level below it.
The dark canvas is nearly black, so every level above it can look clearly
raised.

{% if measured %}
| Level | Light | Dark |
| --- | --- | --- |
{%- for level in measured.levels %}
| {{ level.name }}<br>`--cirth-{{ level.token }}` | `{{ level.light.hex }}`, L {{ level.light.l }} | `{{ level.dark.hex }}`, L {{ level.dark.l }} |
{%- endfor %}

Each level is written from the canvas, `--cirth-canvas`, the input:

```css
{%- for level in measured.levels %}{% if level.light.rule %}
--cirth-{{ level.token }}: {{ level.light.rule }};{% if level.dark.rule != level.light.rule %}
/* dark */ --cirth-{{ level.token }}: {{ level.dark.rule }};{% endif %}{% endif %}
{%- endfor %}
```
{% else %}
| Level | Token |
| --- | --- |
| Recessed | `--cirth-surface-recessed` |
| Canvas | `--cirth-canvas` |
| Raised | `--cirth-surface-raised` |
| Overlay | `--cirth-surface-overlay` |
{% endif %}

What sits on each:

- **Recessed**: a code block, a live example's stage, a band that groups a
  section of a page.
- **Canvas**: the page.
- **Raised**: an `<article>`. A card's header and footer bands sit halfway
  between the canvas and this level
  (`--cirth-card-sectioning-background-color`). In the light scheme the
  step above the canvas is small, and a single close shadow
  (`--cirth-card-box-shadow`) makes it visible.
- **Overlay**: a dialog, a popover, a dropdown list. In the light scheme it
  is the raised level with a larger shadow. In the dark scheme it is also
  clearly lighter than the raised level, so a floating panel is lighter
  than what it covers as well as shadowed, and a one-pixel light line marks
  its top edge.

Every level keeps the canvas's hue (the raised level in light keeps a
quarter of its chroma on its way to white), so a preset that tints its
canvas tints every level with it: `plain` is neutral, `material` keeps its
own hue, and no level is a wash of the accent.

`--cirth-surface` is the level that the current element is on: the canvas at
the root, and a new value in every container that paints a level (an
`<article>`, a card's bands, a dialog, a popover, a dropdown list). A field
paints `--cirth-surface`, so it takes the level of the element that holds
it. If you paint a container of your own, set `--cirth-surface` on it to the
same colour, and the fields inside follow.

Component tokens alias a level: `--cirth-card-background-color` is the
raised level, `--cirth-code-background-color` the recessed one, and the
dropdown and popover backgrounds the overlay one. Override the level to
move every component on it, or the component token to move one.

## Elevation

Two shadows, one for each raised level. A card has a single close shadow; a
dialog, a popover and a dropdown list have `--cirth-box-shadow`, a close
shadow and a wide soft one. In the dark scheme the shadow is black and
denser, because a shadow is hard to see on a nearly black page, and the
overlay adds a one-pixel light line on its top edge. `--cirth-modal-box-shadow`
follows `--cirth-box-shadow`, so one declaration turns every floating
shadow off; a card's is its own token. `material` keeps Material's own
elevation levels and flat cards; `metro` turns every shadow off.

## Edges

Three border roles, derived from the same canvas, from the lowest contrast to
the highest. Every border has the same width, `--cirth-border-width`, on
all four sides.

{% if measured %}
| Edge | Light · dark | On the canvas | Lowest on any level |
| --- | --- | --- | --- |
{%- for edge in measured.edges %}
| {{ edge.name }}<br>`--cirth-{{ edge.token }}` | `{{ edge.light.hex }}` · `{{ edge.dark.hex }}` | {{ edge.light.onCanvas | ratio }} · {{ edge.dark.onCanvas | ratio }} | {{ edge.light.worst | ratio }} · {{ edge.dark.worst | ratio }} |
{%- endfor %}

Contrast columns read light · dark. The rules, from the canvas:

```css
{%- for edge in measured.edges %}
--cirth-{{ edge.token }}: {{ edge.light.rule }};{% if edge.dark.rule != edge.light.rule %}
/* dark */ --cirth-{{ edge.token }}: {{ edge.dark.rule }};{% endif %}
{%- endfor %}
```
{% endif %}

- **Separator** divides content inside a surface: table rows, a card's
  bands, a rule, a blockquote's edge.
- **Container** bounds a surface: a card, a popover, a dropdown list. It
  sits a quarter of the way from the separator to the control edge unless
  you set it.
- **Control** bounds something you operate: a field, a checkbox, a select,
  a meter.

Only the control border has a contrast requirement, 3:1 for the boundary of
a control (WCAG 1.4.11), and it keeps it on every level in both schemes. The
separator and the container only divide and frame content, so they stay as
light as that allows. Under `prefers-contrast: more` all three
move further from the canvas.

## Inks

{% if measured %}
| Ink | Light · dark | Lowest on any level | For |
| --- | --- | --- | --- |
{%- for ink in measured.inks %}
| {{ ink.name }}<br>`--cirth-{{ ink.token }}` | `{{ ink.light.hex }}` · `{{ ink.dark.hex }}` | {{ ink.light.worst | ratio }} · {{ ink.dark.worst | ratio }} | {{ ink.job }} |
{%- endfor %}

Contrast reads light · dark.
{% else %}
`--cirth-ink-strong` for headings, `--cirth-ink` for body text and code,
`--cirth-secondary-text` for secondary actions, `--cirth-muted-color` for
metadata, and `--cirth-primary-text` for links.
{% endif %}

`--cirth-ink` is the input of this family: `--cirth-color` and the
component inks (accordion summary, dropdown, popover, the `<kbd>` fill)
use its value. Headings `h1` to `h4` take the strong ink; `h5` and `h6` take
the body ink, because at the body size a stronger ink would be the only
difference from bold text.

## States

Three families, each driving the same roles:

| Role | Used by |
| --- | --- |
| `--cirth-error` | The solid reading: a worst-band `<meter>` and the `.danger` button fill |
| `--cirth-error-text` | `<del>`, and status text on the page |
| `--cirth-error-border` | An `[aria-invalid="true"]` field, and its focus ring |
| `--cirth-error-active` | The edge of an outline `.danger` button while hovered or pressed |
| `--cirth-error-surface` | A tint to sit status content on |

`--cirth-success` and `--cirth-warning` have the same shape. The error family
has one role more, `--cirth-danger-on-surface`: the label on a `.danger`
button. It is white, and it is its own token rather than the primary's
label, so a theme that sets a dark `--cirth-primary-on-surface` for a light
accent keeps a readable label on a deep red fill. Set it only if your error
colour is light enough to need dark ink.

{% if measured %}
| State | Hue | Text, lowest on any level | Edge, lowest on any level |
| --- | --- | --- | --- |
{%- for status in measured.statuses %}
| {{ status.name | capitalize }} | {{ status.hue }}° | {{ status.light.textWorst | ratio }} · {{ status.dark.textWorst | ratio }} | {{ status.light.borderWorst | ratio }} · {{ status.dark.borderWorst | ratio }} |
{%- endfor %}

Contrast reads light · dark.
{% endif %}

A field in a validation state draws its focus ring in the state's edge
colour, so focus and validity never show two different colours on one
control. Disabled is not a state colour: every control takes
`--cirth-disabled-surface` (the ink at 6%) and `--cirth-disabled-color`
(the ink at 50%) and keeps its geometry, so a disabled primary button is
the same neutral as a disabled secondary one.

A `<mark>` does not imply warning: its background is derived from
`--cirth-primary`, so highlighted evidence follows the chosen accent while
status content stays on the explicit `*-surface` families.

Status hues are not fixed constants, on purpose. If your brand colour is
close to a usual status hue, move the status family rather than avoiding
the brand. What must stay true is that the two remain easy to tell apart,
and that a state is never shown by colour alone (WCAG 1.4.1). Cirth's own
validity styling pairs colour with an icon for that reason.

## Underlying palette

How the default palette is built. None of this is needed to use or retheme
Cirth: it is the reasoning behind the values, for anyone proposing a change
to them.

<details>
<summary>How the scales are derived</summary>

The theme's primitive color scales are Sass `oklch()` literals declared in
`src/theme/_colors.scss` and consumed by `_dual.scss`, `_light.scss`, and
`_dark.scss`. These Sass variables are not public CSS tokens. They seed the
defaults for public inputs such as `--cirth-primary`; relationships from those
inputs to derived semantic tokens remain in the compiled CSS as `var()`,
`color-mix()`, and relative `oklch()` rather than being baked into literals.

Scales are named for the role they play, not for their hue: `$accent-*`
seeds the default accent, `$neutral-*` carries ink, lines and the dark
canvas, and the status colors are `$error-*`, `$success-*` and
`$warning-*`, not `$red-*`, `$green-*` or `$yellow-*`, because that's what
they mean everywhere they're used (invalid/valid form state,
deleted/inserted text).

All five scales share one lightness ladder with 19 steps, from 950
(darkest) to 50 (lightest) in increments of 50 and evenly spaced from 18%
to 96%. Every family defines every step, and picking one is the same
exercise regardless of which family you're in. Chroma is derived rather
than chosen by hand.

Each chromatic scale is pinned to one hue and held at a constant fraction
of that hue's own maximum sRGB chroma within the gamut at every step. The
fraction is the same for every family: 85%. A status colour must be
recognisable at a glance in a small, rare mark, and the accent only fills
controls (a button, a checkbox, a switch, a progress bar), never a page, so
it can be as strong as a status colour without filling the screen with
colour.
The families don't peak at the same step because sRGB's gamut boundary
shape differs per hue. For example, red's ceiling sits at a darker
lightness than green's, but every step of every scale is at the same
fraction of what the screen can display, so the difference in shape comes
from the gamut, not from an inconsistency between families.

`$neutral-*` is derived differently, because it isn't an accent. Its chroma
is a bell that peaks mid-ladder and fades to nothing at the pale end: a
light grey needs more chroma than a dark one to read as tinted rather than as
plain grey, and a large pale surface needs none at all, but it doesn't
return to zero at the dark end. It floors at 70% of the peak, because the
deepest inks and the shadow of a light page come from the two darkest
steps, and a bell that closed symmetrically left them achromatic whatever
hue the family was given.

The neutral's hue has a purpose: at {{ measured.neutralHue if measured else 132 }}deg it
is a grey with a trace of green, opposite the accent on both of Oklab's
colour axes: green where the accent is red, yellow where it is blue. That is
what keeps the accent visible as a signal for a reader who cannot tell
colours apart along one of those axes (red–green or blue–yellow). Under protanopia, deuteranopia or tritanopia the neutral at the
accent's lightness stays clearly apart from it, where a neutral moved round
toward the accent's hue would leave lightness as the only thing separating
a link from the text around it. Both canvases take the neutral's hue too,
so the accent is left to action and position.

`$accent-*`'s hue (324deg, a magenta) isn't an arbitrary pick. Of the hues
that keep the accent apart from the neutrals and from the status colours
under colour vision deficiency, it sits furthest from the accents of widely
used systems and CSS tools. `$error-*` sits a deliberate 62deg away from it:
a destructive action and a primary one share a page, and the palette must
keep them apart without making either one more prominent.

The presets (`src/presets/`) declare only the values for the
inputs and roles they intentionally change. They do not duplicate the theme's
surface levels, component styles, reset rules, or scheme wiring: each scheme
difference is stated once as a `light-dark()` pair, which is why `plain` fits
in five declarations.

Cirth targets browsers with native `oklch()` support (see the
[browser floor](/compatibility#browser-support)), so the compiled CSS ships
`oklch()` directly rather than converting it to a hex or Lab fallback.

</details>

## Related pages

- [Colour schemes and themes](/themes) for light, dark and increased-contrast values.
- [Presets](/presets) for maintained token override sets.
- [Token reference](/tokens) for every public colour property.
- [Customization](/customization) for placement and cascade rules.
