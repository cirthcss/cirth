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
colour groups, which have the same roles. A neutral button (`.secondary`,
`[type="reset"]`, or a dialog close command) paints the raised surface
level in light and one step lighter than a card in dark, with a visible
control border (`--cirth-form-element-border-color`) and a 6% ink wash on
hover, so it reads clearly on cards and dialogs while staying quieter than
the primary action beside it. The contrast group is the fill with the most
contrast.
`.secondary` and `.contrast` on a button or a link choose its colour group;
`.outline` and `.ghost` keep the group and remove the fill. See
[Button](/content/button).

## Surface levels

Four levels, each derived from `--cirth-canvas` with relative colour syntax,
lowest first. The light canvas (`oklch(0.96 0.006 132)`) sits one clear
step below the raised level so cards lift off the page without needing a
visible border. The dark canvas (`oklch(0.165 0.006 132)`) is nearly black,
so each level above it reads as a distinct step.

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

- **Recessed**: a code block, a segmented control's track, a live example's
  stage.
- **Canvas**: the page.
- **Raised**: an `<article>`, a `.card`, a neutral `.notice`, a neutral
  button in light and a `<kbd>` key cap. A card's header and footer bands
  sit halfway between the canvas and this level in light, and one step
  below the panel in dark (`--cirth-card-sectioning-background-color`).
  Cards draw no visible border by default (`--cirth-card-border-color:
  transparent`); level 1 elevation and the top rim separate them from the
  canvas.
- **Overlay**: a dialog, a popover, a select's picker. Neutral popovers and
  select pickers paint the opaque overlay token mixed at
  `--cirth-floating-background-mix` (88% light, 100% dark) with
  `--cirth-floating-backdrop-filter`, while children still read the opaque
  colour as `--cirth-surface`. In the dark scheme the overlay level is
  lighter than the raised level, and a dialog's bands step down from its
  own panel so card and dialog bands keep the same visual contrast.

Every level keeps the canvas's hue (the raised level in light keeps a
quarter of its chroma on its way to white), so a preset that tints its
canvas tints every level with it: `metro` is neutral, `material` keeps its
own hue, and no level is a wash of the accent.

`--cirth-surface` is the opaque level that the current element is on: the
canvas at the root, and a new value in every container that paints a level
(a card, its bands, a code block, a dialog, a popover, a notice, a select's
picker, a selected row). In the default theme, fields paint
`--cirth-form-element-background-color` (the raised level in light and the
recessed level in dark); setting `--cirth-form-element-background-color:
initial` makes fields fall back to `--cirth-surface` so they take the level
of the element that holds them. State tints (such as a notice, a selected
row or a striped row) also record the untinted surface beneath them in
`--cirth-surface-base`, so a `.badge` mixes into that base and keeps its
hue and 4.5:1 contrast. If you paint a container of your own, set
`--cirth-surface` on it to the same colour, and badges (and fields with
`initial` background) inside follow.

Component tokens alias a level: `--cirth-card-background-color` is the
raised level, `--cirth-code-background-color` the recessed one, and the
popover and modal backgrounds the overlay one. Override the level to move
every component on it, or the component token to move one.

## Elevation

Four elevation levels (`--cirth-elevation-1` to `--cirth-elevation-4`) and
a top-edge highlight (`--cirth-rim`). Cards compose `--cirth-rim` with
level 1; neutral popovers and select pickers compose `--cirth-rim` with
level 3 (`--cirth-box-shadow`); dialogs compose `--cirth-rim` with level 4
(`--cirth-modal-box-shadow`). Buttons stay off the elevation levels with a
flat fill on a ring and a 2px shadow (3px under the pointer). In the dark
scheme each level's ring is lighter than the surface it outlines, so cards
and overlays stay readable on a near-black canvas. `--cirth-modal-box-shadow`
reads `--cirth-elevation-4` directly, so flattening overlays requires
setting the level tokens or both `--cirth-box-shadow` and
`--cirth-modal-box-shadow` to `0 0 0 transparent`. `material` uses its own
overlay elevation and flat outlined cards; `metro` turns every shadow off
with `0 0 0 transparent`. See [Depth and motion](/foundations/depth-and-motion).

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

- **Separator** (`--cirth-muted-border-color`) divides content inside a
  surface: table rows, a card's bands, a rule, a blockquote's edge.
- **Container** (`--cirth-container-border-color`) bounds structured panels
  such as code blocks, table heads, flat presets and cards under increased
  contrast. It sits a quarter of the way from the separator to the control
  edge unless you set it. `--cirth-card-border-color` is `transparent` by
  default in the default theme because cards float on elevation 1, and
  returns to the container edge in flat presets and under
  `prefers-contrast: more`.
- **Control** (`--cirth-form-element-border-color`) bounds something you
  operate: a field, a checkbox, a select, a meter, a `<kbd>` key cap.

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
component inks (accordion summary, popover) use its value. Headings `h1` to
`h4` and `<kbd>` take the strong ink (`--cirth-ink-strong`); `h5` and `h6`
take the body ink, because at the body size a stronger ink would be the
only difference from bold text.

## States

Three families, each driving the same roles:

| Role | Used by |
| --- | --- |
| `--cirth-error` | The solid reading: a worst-band `<meter>` and error badges |
| `--cirth-error-text` | `<del>`, status links in notices and tinted popovers, and status text on the page |
| `--cirth-error-border` | An `[aria-invalid="true"]` field, and its focus ring |
| `--cirth-error-active` | The edge of an outline `.danger` button while hovered or pressed |
| `--cirth-error-surface` | The tint mixed into notices, badges and error popovers |

`--cirth-success` and `--cirth-warning` have the same shape. The `.danger`
button fill takes the primary fill's chroma at a fixed red hue (25deg; 0.04
darker at rest, 0.09 darker on hover) so destructive actions carry the same
visual weight as primary ones. Its label token, `--cirth-danger-on-surface`, aliases
`--cirth-primary-on-surface` by default and can be set independently when a
preset or theme needs its own contrast (for example, `material` uses a deep
red label in dark mode on its light danger fill).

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
difference is stated once as a `light-dark()` pair, which is why a preset
that changes only the accent and the canvas fits in two declarations.

Cirth targets browsers with native `oklch()` support (see the
[browser floor](/compatibility#browser-support)), so the compiled CSS ships
`oklch()` directly rather than converting it to a hex or Lab fallback.

</details>

## Related pages

- [Colour schemes and themes](/themes) for light, dark and increased-contrast values.
- [Presets](/presets) for maintained token override sets.
- [Token reference](/tokens) for every public colour property.
- [Customization](/customization) for placement and cascade rules.
