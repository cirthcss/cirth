---
layout: docs.njk
description: Migrate existing Cirth projects across breaking selector, token, layout and component changes.
---

# Upgrading

Cirth is pre-1.0, so a breaking change ships in a minor release. Each
breaking change has an entry here: what stopped working and what to do. A
change that makes the documented API obsolete also starts a new line of
documentation; switch lines with the version selector in the header.

After 1.0 the same boundary becomes a major release, and this page keeps
the same format.

## Next release, from v0.17.x

These changes are on the development line and not yet in a published
version. Cirth moves its default presentation to **application density**
(14px interface text, 36px controls, 32px table rows, fluid containers,
visible depth and motion) and moves reading presentation to an opt-in
[editorial layer](/editorial). Each change a consumer can observe has a
spec in the repository's `specs/` directory.

Check these breaking removals and selector changes first:

- **Removed files and classes:** [`details.dropdown`](#removed-detailsdropdown),
  [the `plain` preset](#removed-the-plain-preset),
  [`table.controls`](#tables-native-defaults-scrolling-figures-and-removed-controls), and
  [`.outline` buttons](#removed-outline-buttons).
- **Markup and token changes:**
  [`aria-selected` in navigation](#navigation-and-links),
  [heading tokens (`--cirth-h1-font-size`)](#heading-tokens),
  [spacing knobs and `--cirth-container-max-width`](#spacing-knobs-container-width-and-flow),
  [token cleanup, motion scale and `--cirth-font-size-sm`](#token-cleanup-motion-scale-and-small-font-step),
  [token surface cleanup, Material accessibility and legacy hooks](#token-surface-cleanup-material-accessibility-and-legacy-hooks),
  [semantic selectors, editorial defaults and color input](#semantic-selectors-editorial-defaults-and-color-input),
  [application density and `.editorial`](#application-density-base-size-and-the-editorial-layer).

### Removed `.outline` buttons

The `.outline` button modifier family (`.outline`, `.outline.secondary`,
`.outline.contrast`, `.outline.danger`) and `--cirth-button-outline-border-color`
are removed. `.secondary` now carries a visible border on cards and dialogs in
the default theme, `prefers-contrast: more` and `forced-colors: active`, while
`.contrast` and `.ghost` (including `.ghost.secondary`, `.ghost.contrast` and
`.ghost.danger`) remain in full.

| v0.17.x | Next release |
| --- | --- |
| `<button class="outline">` | `<button class="secondary">` or `<button class="ghost">` |
| `<button class="outline secondary">` | `<button class="secondary">` |
| `<button class="outline danger">` | `<button class="ghost danger">` or `<button class="danger">` |
| `<button class="outline contrast">` | `<button class="contrast">` or `<button class="ghost contrast">` |
| `--cirth-button-outline-border-color` | `--cirth-button-secondary-border-color` |

[Button](/content/button).

### Token cleanup, motion scale and small font step

Unused root tokens, competing motion primitives and internal icon slots are
removed, and `--cirth-font-size-sm` is recalibrated to `13px` (`xs` `12px` <
`sm` `13px` < `md` `14px`). All remaining preset hooks are declared on `:root`
or `scheme-roots` and exported in `dist/tokens/*.tokens.json`.

| Removed or changed | Replacement |
| --- | --- |
| `--cirth-typography-spacing-vertical` | `--cirth-flow-element` or `--cirth-spacing` |
| `--cirth-secondary-border`, `--cirth-secondary-border-active` | `--cirth-button-secondary-border-color` |
| `--cirth-secondary-on-surface` | `--cirth-button-secondary-color` |
| `--cirth-error-active`, `--cirth-success-active`, `--cirth-warning-active` | `--cirth-error-text`, `--cirth-success-text`, `--cirth-warning-text` |
| `--cirth-elevation-2` | `--cirth-elevation-1` or `--cirth-elevation-3` |
| `--cirth-z-index-modal-backdrop`, `--cirth-z-index-sticky` | Native `showModal()` top layer, or set `z-index` directly |
| `--cirth-duration-fast` | `--cirth-motion-press` or `--cirth-motion-state` |
| `--cirth-duration-slow`, `--cirth-duration-slower` | `--cirth-motion-large-in`, `--cirth-motion-travel` |
| `--cirth-ease-linear`, `--cirth-ease-in`, `--cirth-ease-in-out` | `linear`, `--cirth-ease-exit`, `--cirth-ease-state` |
| `--cirth-icon-height`, `--cirth-icon-position`, `--cirth-icon-width` | Internal calculation helpers removed from CSS output |
| `--cirth-font-size-sm` (`14px` → `13px`) | Use `--cirth-font-size-md` where `14px` is wanted |

[Token reference](/tokens).

### Token surface cleanup, Material accessibility and legacy hooks

Dead or unused root scale tokens, redundant aliases and invalid ARIA or HTML
selectors are removed, `--cirth-font-size-lg` fills the 16px step between
`md` (14px) and `xl` (20px), control shadows move to their own local slot
`--cirth-control-box-shadow`, and the Material preset adds an accessible
outline border on neutral buttons and AAA muted ink under
`prefers-contrast: more`:

| Removed or changed | Replacement |
| --- | --- |
| `--cirth-font-family-serif` | Set a serif stack in application CSS or `--cirth-font-family-display` |
| `--cirth-font-size-5xl`, `-6xl`, `-7xl` | `--cirth-display-font-size` or `--cirth-font-size-4xl` |
| `--cirth-font-size-lg` (`18px` → `16px`) | Use `--cirth-h4-font-size` or `1.125rem` where `18px` is wanted |
| `--cirth-line-height-none`, `--cirth-line-height-loose` | `1` and `2` directly in CSS |
| `--cirth-space-0`, `--cirth-space-20`, `--cirth-space-24` | `0`, `5rem` / `6rem` or `--cirth-space-16` |
| `--cirth-border-width-0` | `0px` (with a unit so `calc()` stays valid) |
| `--cirth-duration-normal`, `--cirth-ease-out` | `--cirth-motion-state`, `--cirth-ease-enter` or `--cirth-ease-state` |
| `--cirth-group-box-shadow` | Removed; `.group` uses focus outlines instead of a separate group shadow |
| `--cirth-accordion-close-summary-color`, `--cirth-accordion-open-summary-color` | `--cirth-accordion-summary-color` |
| `--cirth-table-row-stripped-background-color` | `--cirth-table-row-striped-background-color` (classes builds only) |
| Local `--cirth-box-shadow` slot on buttons and inputs | `--cirth-control-box-shadow`; `--cirth-box-shadow` stays free for container elevation inheritance |
| Validation helper text reading `--cirth-ins-color` / `--cirth-del-color` | Reads `--cirth-success-text` / `--cirth-error-text` (keeps `--cirth-ins-color` / `--cirth-del-color` for `<ins>` / `<del>`) |
| `label[aria-disabled="true"]` | Put `aria-disabled="true"` (or `disabled`) on the input, select or textarea; Cirth styles the enclosing or preceding `label` automatically via `:has()` |
| `<button rel="prev">` in dialog headers | Use `<button type="button" class="close" aria-label="Close">` in classes builds, or an empty `<button type="button" command="close" aria-label="Close"></button>` with no whitespace or child nodes between the tags in classless builds (`a[rel="prev"]` remains supported) |
| Material neutral buttons (`.secondary`, `[type="reset"]`, `command="close"`) | Now carry a 1px outline border (`--cirth-form-element-border-color`, ≥ 3.7:1 on Material Light dialogs) |
| Material `prefers-contrast: more` muted text | `--cirth-muted-color` aligns to `light-dark(#322f37, #e6e0e9)` (≥ 10:1 AAA on canvas, cards and dialogs) |

[Token reference](/tokens), [Presets](/presets), [Dialog](/components/modal).

### Semantic selectors, editorial defaults and color input

Several presentation hooks tied to ARIA roles or editorial defaults are
narrowed or moved:

| v0.17.x | Next release |
| --- | --- |
| `<summary role="button">` | `<summary class="button">` (classes builds); keeps native disclosure semantics and visible chevron in `forced-colors: active` |
| `<form role="search">` joined automatically in classes builds | `<form class="group" role="search">` in classes builds; bare `[role="search"]` stays a joined group in classless builds only |
| `[aria-busy="true"]::before` on any non-form element | Restricted to actionable controls (`button`, `a`, `[role="button"]`, `summary`) and `:empty` containers (button-like `input`s keep background spinners); non-empty `<table>`, `<ul>`, `<section>` regions no longer receive a stray spinner |
| `ul li { list-style: square; }` and `html { text-rendering: optimizeLegibility; }` | Core unordered lists use native `disc` markers; `optimizeLegibility` moves to `.editorial` |
| `--cirth-blockquote-border-color`, `--cirth-blockquote-footer-color` | Removed redundant aliases; blockquotes read `--cirth-muted-border-color` and `--cirth-muted-color` directly |
| `input[type="color"]` stretched to `width: 100%` | Natural compact swatch width (`56px` at default base); set `width: 100%` explicitly if a full-width bar is wanted |

[Accordion](/components/accordion), [Group](/components/group), [Loading](/components/loading), [Color input](/forms/input-color).

### Application density, base size and the editorial layer

Running text, form controls and table rows are now tuned for application
screens instead of long-form reading:

| What | v0.17.x → Next release | How to restore |
| --- | --- | --- |
| Text and leading | 16px / 24px → 14px / 20px (`--cirth-base-size: 0.875rem`) | Load the [editorial layer](/editorial) with `class="editorial"`, or set `--cirth-base-size: 1rem` |
| Controls (mouse) | 44px → 36px (44px and 16px field text on coarse pointers) | Set `--cirth-form-element-spacing-vertical` (and `-horizontal` when overriding on a descendant) |
| Table body row | 41px → 32px (45px coarse, 44px `.editorial`) | Set `--cirth-table-row-height` |
| Card padding | 20px → 16px (`--cirth-space-4`) | Set `--cirth-component-spacing` or `--cirth-block-spacing-vertical` / `-horizontal` |

Every font size, heading step, spacing knob and text-bound metric now
derives from `--cirth-base-size`. Set `--cirth-base-size` in `rem` on a
theme root (`:root`, `:host` or `.cirth`) so relative formulas work in
every browser. For reading-focused pages or prose regions (16px on 24px,
60rem measure, reading heading ladder and 44px rows), load
`dist/cirth.editorial.min.css` (`@cirthcss/cirth/editorial`) after Cirth
and any preset, and add `class="editorial"` to `html` or to a region.
Control spacing tokens now use `em` formulas; four tokens move to the
`unrepresented` list in `dist/tokens/*.tokens.json`:
`--cirth-form-element-spacing-vertical`,
`--cirth-form-element-spacing-horizontal`,
`--cirth-nav-link-spacing-vertical` and `--cirth-line-height`.
[Editorial layer](/editorial), [Type system](/foundations/typography).

### Heading tokens

Headings now read dedicated tokens (`--cirth-h1-font-size` through
`--cirth-h6-font-size`: 26, 22, 20, 18, 16 and 14px at the default base),
so `h1` no longer reads `--cirth-font-size-3xl`. If your theme sized `h1`
through `--cirth-font-size-3xl`, set `--cirth-h1-font-size` instead.

### Spacing knobs, container width and flow

Spacing is split between two root knobs that both default to 16px at 14px
to 16px text:

- `--cirth-spacing` controls **flow rhythm** between blocks, `.grid` gaps
  and landmark/section padding. It no longer reads `--cirth-space-4`.
- `--cirth-component-spacing` drives the **space scale** (`--cirth-space-1`
  to `--cirth-space-16`) and component interiors (cards, dialogs, notices,
  popovers, table cells).

If you set `--cirth-space-4` to move page rhythm, set `--cirth-spacing`
instead; if you set `--cirth-spacing` to change card padding, set
`--cirth-component-spacing` instead.

- **Tighter flow steps:** group, section and chapter steps tighten to 24,
  24 and 32px at the default base; load the [editorial layer](/editorial)
  or set `--cirth-flow-group`, `-section` and `-chapter` to restore the
  reading rhythm.
- **Fluid container:** `--cirth-container-max-width` is now `100%` (was
  `60rem`) on `.container` and classless landmarks (`body > main`, etc.),
  and moves to `unrepresented` in the DTCG token export. Set
  `--cirth-container-max-width: 60rem` or load `.editorial` for a reading
  column.
- **Flow in block containers:** sibling flow applies inside block
  containers (including `div` wrappers beside blocks, and cards taking the
  group step). If a layout relied on `0px` after a `div`, set
  `margin-block-start: 0` on the element.
- **Choice options:** checkbox and radio labels take a bottom margin
  instead of a sibling top margin (fixing misaligned first items in grids),
  adding 4px below the last option at the default base (8px under
  `.editorial`, 0px on coarse pointers) in a padded container; use `.row`,
  `.grid` or remove the margin in application CSS if needed.
- **Filter forms:** a `<form>` directly inside `<search>` lays out as a
  wrapping horizontal filter row, and its `<select>` gets an `8rem` minimum
  width. Move fields out of `<search>` or override the form layout if you
  want a stacked search form.
- **Page introduction:** the element directly after `main > header` starts
  at the section step below it; remove custom margins you added there, or
  set `main > header + * { margin-block-start: 0; }`.

[Spacing and layout](/foundations/spacing), [Container](/layout/container).

### Depth, surfaces and materials

Cirth adds layered elevation, a lower light canvas and translucent
overlays:

- **Canvas and cards:** the light canvas steps down to
  `oklch(0.96 0.006 132)`. Cards float on `--cirth-elevation-1` and
  `--cirth-rim` with `--cirth-card-border-color: transparent` (restored in
  flat presets, forced colours and `prefers-contrast: more`). The container
  border now has its own token, `--cirth-container-border-color`; if your
  CSS read `--cirth-card-border-color` to draw borders on other panels,
  read `--cirth-container-border-color` instead.
- **Elevation tokens and flat overrides:** three levels
  (`--cirth-elevation-1`, `--cirth-elevation-3` and `--cirth-elevation-4`) and `--cirth-rim`
  compose into cards, popovers and dialogs. `--cirth-modal-box-shadow` no
  longer aliases `--cirth-box-shadow`, so flattening every overlay requires
  setting the level tokens or setting both `--cirth-box-shadow` and
  `--cirth-modal-box-shadow`. Always disable shadows with
  `0 0 0 transparent`, never `none` (`none` invalidates shadow lists that
  compose a focus halo).
- **Buttons:** raised buttons paint a flat fill on a ring and a 2px shadow
  (3px under the pointer). Neutral buttons (`.secondary`, `[type="reset"]`,
  close commands) paint the raised surface in light (one step lighter than
  a card in dark) instead of a 9% ink fill. `.danger` derives its fill from
  `--cirth-primary-surface` at the error hue, with
  `--cirth-danger-on-surface` aliasing `--cirth-primary-on-surface`.
- **Fields, unchecked marks and range:** inputs, selects, textareas and
  unchecked checkboxes and radios sit as recessed wells on
  `--cirth-form-element-background-color` (`--cirth-surface-raised` in
  light, `--cirth-surface-recessed` in dark) with
  `--cirth-form-element-box-shadow`. `[type="range"]` pairs a recessed
  groove track with an elevated knob using `--cirth-switch-thumb-box-shadow`.
  To restore flat surface-matched fields, set
  `--cirth-form-element-background-color: initial` (so each field resolves
  its container's `--cirth-surface`) and
  `--cirth-form-element-box-shadow: 0 0 0 transparent`.
- **Translucent overlays:** neutral popovers and styled select pickers mix
  their overlay background at `--cirth-floating-background-mix` (88% light,
  100% dark) with `--cirth-floating-backdrop-filter`. Set `100%` and `none`
  for opaque overlays.
- **Checked marks and focus halo:** checked checkboxes, radios and switches
  hold 3:1 against their surface by fill alone in both schemes, and focused
  controls add a 20% accent halo outside the focus ring (omitted inside
  groups).
- **Nested radii:** card bands tighten by 1px (`$band-radius`) and chosen
  segmented options move from 5px to 4px to stay concentric with their
  containers.

[Depth and motion](/foundations/depth-and-motion), [Colors](/colors).

### Motion system

- `--cirth-transition` changes from `200ms` decelerating to `150ms` state
  easing, derived from `--cirth-motion-state` and `--cirth-ease-state`.
  Override the named duration and easing tokens (`--cirth-motion-*`,
  `--cirth-ease-*`) to retune motion by size and direction.
- `--cirth-control-press-offset` changes from `1px` to `0.5px` (and moves
  only inside `prefers-reduced-motion: no-preference`).
- Dialogs and popovers enter on `translate` and `scale` (instead of
  `transform`) using `--cirth-ease-spring`, so an author's `transform`
  composes cleanly. Under `prefers-reduced-motion: reduce`, overlays fade
  in 150ms without moving instead of flashing abruptly.

### Removed: `details.dropdown`

`details.dropdown`, the five `--cirth-dropdown-*` tokens and
`--cirth-z-index-dropdown` are removed. A `<details class="dropdown">`
now renders as an ordinary disclosure.

- For choosing a value, use a native `<select>` (whose picker Cirth styles
  automatically on fine pointers where supported).
- For a menu of links or commands, use a `<button popovertarget="...">`
  and a `[popover]` holding a list.
- For a navigation submenu, use a popover, a separate page, or a
  `<details>` disclosure in a sidebar.
- Replace `--cirth-dropdown-*` overrides with `--cirth-popover-*`, and
  define your own `z-index` (was `1000`) if you read
  `--cirth-z-index-dropdown`.

[Select](/forms/select), [Popover](/components/popover).

### Removed: the `plain` preset

`@cirthcss/cirth/presets/plain`, `@cirthcss/cirth/presets/plain.css` and
`dist/presets/plain.css` and `.min.css` no longer exist. If you loaded
Plain, paste its declarations into your own stylesheet, after Cirth:

```css
@layer cirth {
  :root, :host, .cirth {
    --cirth-primary: light-dark(oklch(52% 0.17 258deg), oklch(72% 0.13 258deg));
    --cirth-canvas: light-dark(oklch(97.8% 0 0deg), oklch(16.5% 0.006 264deg));
    --cirth-font-family-display: var(--cirth-font-family);
    --cirth-border-radius: var(--cirth-radius-xs);
    --cirth-motion-state: 100ms;
  }

  @media (prefers-contrast: more) {
    :root, :host, .cirth {
      --cirth-primary: light-dark(oklch(41% 0.17 258deg), oklch(86% 0.09 258deg));
      --cirth-primary-surface: light-dark(oklch(41% 0.17 258deg), oklch(42% 0.14 258deg));
      --cirth-primary-surface-active: light-dark(oklch(34% 0.15 258deg), oklch(35% 0.13 258deg));
      --cirth-link-visited-color: light-dark(oklch(38% 0.02 258deg), oklch(80% 0.02 258deg));
    }
  }
}
```

The block sits in Cirth's layer, as the preset did, so any rule of yours
outside a layer still wins over it.

### Material and Metro presets

Material aligns its density, shapes, container hierarchy, controls and
motion to Material Design 3 on the application core: 40px controls and
table rows (44px under a coarse pointer), headings 28/22/16/14/14px, 4px
fields and menus, 8px badges, 12px outlined cards on
`surface-container-low` with seamless bands, 28px dialogs on
`surface-container-high` with 24px padding and seamless bands, pill
standalone buttons (joined `.group` buttons keep 4px), tonal neutral buttons (`#e8def8` /
`#4a4458`), 2px unchecked checkbox/radio and hollow switch borders, divided
pill segmented controls with secondary-container selection and primary
selection stroke, framed linear progress bars, crisp focus outlines with no
outer halo, active stacked-nav pills (side bar restored in forced colours
and increased contrast), menus and popovers without an edge in light
(restored in dark and under increased contrast), level 1 button shadow on
hover, no press movement, emphasized motion curves and a deep red danger
label (`#410e0b`) in dark. To restore an earlier value, set its token after
the preset (and on `[data-theme]` elements for scheme tokens):

| What | Token | Earlier value |
| --- | --- | --- |
| 36px controls with a mouse | `--cirth-form-element-spacing-vertical` | `0.5em`, inside `@media not all and (any-pointer: coarse)`, so touch keeps 44px |
| Heading sizes | `--cirth-h1-font-size` to `--cirth-h5-font-size` | `calc(var(--cirth-base-size) * 26 / 14)`, then 22, 20, 18 and 16 in place of 26 |
| Field, menu, badge, button and dialog corners | `--cirth-border-radius`, `--cirth-popover-border-radius`, `--cirth-badge-border-radius`, `--cirth-button-border-radius`, `--cirth-modal-border-radius`, `--cirth-modal-padding` | `var(--cirth-radius-lg)`, `var(--cirth-card-border-radius)`, `var(--cirth-radius-pill)`, `var(--cirth-border-radius)`, `var(--cirth-card-border-radius)`, `var(--cirth-space-4)` |
| Checkbox corner and stroke | `--cirth-checkbox-border-radius`, `--cirth-choice-border-width` | `min(var(--cirth-border-radius), var(--cirth-radius-sm))`, `var(--cirth-form-element-border-width)` |
| Neutral button and active nav pill | `--cirth-button-secondary-background-color`, `-color`, `--cirth-nav-current-background-color`, `-border-radius`, `-bar-width` | Core raised surface / strong ink; `transparent`, `var(--cirth-border-radius)`, `0.1875rem` |
| Focus halo | `--cirth-focus-halo-width` | `0.375rem` |
| Card edge | `--cirth-card-border-color` | `var(--cirth-container-border-color)` |
| Menu and popover edge | `--cirth-popover-border-color` | `var(--cirth-card-border-color)` |
| Button hover shadow | `--cirth-button-hover-box-shadow` | `0 0 0 transparent` |
| Press movement | `--cirth-control-press-offset` | `0.5px` |
| Entrances and exits | `--cirth-ease-enter`, `-exit`, `--cirth-motion-small-in`, `-small-out`, `-large-in`, `-large-out`, `-travel`, `-glide` | `cubic-bezier(0.16, 1, 0.3, 1)`, `cubic-bezier(0.5, 0, 0.75, 0)`, 220, 140, 320, 200, 420 and 280ms |
| Dark danger label | `--cirth-danger-on-surface` | `var(--cirth-primary-on-surface)` |

Metro takes stark `#fff`/`#000` canvases with explicit flat neutral surface
levels, a light (300) signage heading ladder (40/28/20/16/14/14px), 2px
frames on interactive controls and switches while keeping 1px table rules
and card borders, square `0px` badges, rectangular hollow switches, a
rectangular `10px` cobalt slider bar, framed linear progress bars,
square divided segmented controls with full cobalt selection, crisp focus
outlines with no outer halo, flat bordered neutral buttons (`transparent`
fill with `--cirth-form-element-border-color`), crisp popover borders, fast
exits (120ms small, 167ms large) and `0px` press movement. It no longer sets
`--cirth-font-size-3xl` (set `--cirth-font-size-3xl: 2rem` after the preset
if your CSS reads it) and no longer sets `--cirth-transition` directly (it
sets the motion tokens, from which `--cirth-transition` still resolves).
Both presets combine with the [editorial layer](/editorial): load Cirth,
the preset, then `cirth.editorial.css`. [Presets](/presets).

### Navigation and links

- **`aria-selected` no longer marks the current navigation link:** replace
  `aria-selected="true"` on nav links with `aria-current="page"` (or
  `"step"`, `"location"`, `"true"`).
- **External link indicator:** links with `target="_blank"` automatically
  show a trailing arrow drawn through `--cirth-icon-external` (never
  wrapping onto a line alone and omitted from the accessible name). Remove
  your own icon if you drew one; do not set `--cirth-icon-external: none`
  as an opt-out (the arrow is a masked fill).
- **Stacked navigation:** current items show a bold accent label and an
  inline-start edge bar (preserved in forced colours); nested lists draw a
  guide rail; `a.button` and `a[role="button"]` keep their button box
  instead of becoming `display: block` links.
- **Breadcrumbs:** in class-enabled builds, `nav.breadcrumb` draws a
  breadcrumb with any accessible name (`aria-label="breadcrumb"` still
  works in every build). Ancestors use `--cirth-primary-text`, the current
  item uses full ink at medium weight, separators are quieter and silent,
  and a breadcrumb inside a page header is no longer styled as a navbar.
  [Navigation](/components/nav#breadcrumb).

### Tables: native defaults, scrolling figures and removed `.controls`

- **Row rules and headings:** rules appear between rendered rows only (no
  closing line under the last visible row, skipping `[hidden]` rows).
  Column and footer heads use medium weight; the line under `thead` uses
  `--cirth-container-border-color`; `tbody th` uses strong ink at medium
  weight.
- **`table.controls` removed:** styling controls placed alone in table
  cells is now the default of every table in every build (compact controls
  4px shorter than the row, 44px on coarse pointers). Remove `controls`
  from your tables. A cell with another rendered element beside its control
  keeps ordinary cell padding.
- **Scrolling `<figure>` in every build:** a `<figure>` holding a `<table>`
  and at most its `<figcaption>` now scrolls horizontally, keeps column
  headers and row identifiers on one line by default
  (`--cirth-table-head-white-space: nowrap`, wrapping to `normal` in
  `.editorial` and print), lets body `td` cells wrap naturally, protects
  `code`/`samp` cells (`8.5rem`) and `tbody th`
  (`--cirth-table-row-head-min-width`: `10rem` in core, `7.5rem` in
  `.editorial`), participates in the table-card layout inside
  `article`/`.card`, and opens to `overflow: visible` in print. Add
  `tabindex="0"` to the `<figure>` so keyboard users can scroll it.
- **Code and row heads in scrolling tables:** inside `.overflow-auto > table`
  or a scrolling `figure > table`, cells holding `code`/`samp` have an
  `8.5rem` minimum width, `tbody th` reads `--cirth-table-row-head-min-width`
  (`10rem` in core, `7.5rem` in `.editorial`), column headers and row
  identifiers read `--cirth-table-head-white-space`, and body `td` cells
  wrap normally.
- **Tables in cards:** an `article` or `.card` whose body is one table
  (directly, in a scrolling `<figure>`, or in `.overflow-auto`), with
  optional `header` and `footer`, removes outer card padding so rows reach
  the inner edges and headers, footers, captions and figcaptions align with
  the first column. Wrap the table in a `div` to keep padded card spacing.
- **New table options (classes builds):** `.numeric` aligns columns to the
  end, `.sort` in a `<th>` draws chevrons from `aria-sort`, `.selection` on
  the checkbox cell tints checked rows, and `.toolbar` pairs a start group
  and an end group in a card band. Preview-only classes `.table-frame`,
  `table.sortable`, `table.selectable`, `table.sticky-header`,
  `table.compact` and `--cirth-table-sticky-inset` were removed before
  release: set `--cirth-table-row-height` for denser rows and use the
  [sticky headings recipe](/patterns/data-table#sticky-column-headings) for
  sticky headers.

[Table](/content/table), [Card](/components/card#a-table-as-the-body).

### Cards and dialogs

- **Card structure:** header separators are removed (footers keep theirs);
  a direct `header` holding only an image `<figure>` makes the image flush
  with the card's top and side edges (wrap the figure in a `div` to frame
  it). A direct card in `.grid` with a direct `footer` pins its footer to
  the bottom edge in a flex column. A card `footer` holding only commands
  lays them out as a wrapping row of actions without `.actions`.
- **`.card` and `a.card`:** `.card` applies card styling to any element
  (such as `section.card`); `<a class="card" href="...">` renders as a
  block interactive card without underline or visited colour. Rename any
  existing `.card` class of your own if it conflicts.
- **Dialog footers and close commands:** a dialog `footer` holding only
  actions (including `form[method="dialog"]`) lays them out on one wrapping
  line at the end of the band. A button with `command="close"` or
  `command="request-close"` is drawn as the neutral button in every build
  (including classless); set explicit colours if you want a filled close
  button.

[Card](/components/card), [Dialog](/components/modal).

### Forms, choices, keys and overlays

- **Styled `<select>` picker:** on fine pointers where the browser supports
  `appearance: base-select`, Cirth styles the dropdown picker using the
  overlay surface tokens while keeping the closed field look. Set
  `appearance: auto` on a `select` to restore the system picker.
- **Segmented choice:** `fieldset.segmented` renders as one recessed track
  with a raised chosen option and a gliding indicator; it switches between
  a row and a column at `em` thresholds instead of wrapping.
- **Switch:** the thumb moves with `translate` and `--cirth-transition`
  (150ms default); update any custom CSS that moved `[role="switch"]::before`
  with `margin-inline-start`.
- **Keyboard keys (`<kbd>`):** `<kbd>` renders as a key cap on the raised
  surface with the control border and an inner bottom edge, sized so lines
  and table rows never grow. `--cirth-code-kbd-background-color` and
  `--cirth-code-kbd-color` change from ink/canvas to raised/strong ink; set
  them to `var(--cirth-ink)` and `var(--cirth-background-color)` to keep
  the inverted cap. [Code](/content/code).
- **Popover status families:** in class-enabled builds, `.success`,
  `.warning` and `.error` style any `[popover]`, including
  `popover="manual"` (opting that manual popover into the surface). If your
  own manual popover chrome already used those class names, rename them.
  [Popover](/components/popover).
- **Busy regions with placeholders:** `[aria-busy="true"]:has(.skeleton)`
  suppresses the loading spinner so placeholders are the sole indicator.

### New classes (class-enabled builds)

If your markup already uses any of these class names for other styles,
rename them or adjust your selectors:

- Layout and actions: `.actions` ([Actions](/layout/actions)), `.toolbar`
  ([Toolbar](/layout/toolbar)), `.button` on links and `<summary>`
  ([Button](/content/button#a-link-drawn-as-a-button), [Accordion](/components/accordion)), `.card`
  ([Card](/components/card)).
- Status and feedback: `.badge` ([Badge](/components/badge)), `.notice`
  ([Notices](/components/notice)).
- Application patterns: `.skeleton` ([Skeleton](/components/skeleton)),
  `.avatar` ([Avatar](/components/avatar)), `nav.pagination`
  ([Pagination](/components/pagination)).
- Table helpers: `.numeric`, `.sort`, `.selection`
  ([Table](/content/table)).

### Hidden elements and colour contrast

- **`hidden` enforcement:** Cirth rules never display an element with the
  `hidden` attribute in any build (`hidden="until-found"` is left to the
  browser in any letter case), and `aria-hidden="false"` no longer overrides
  `hidden`. Use `.sr-only` without `hidden` for screen-reader-only text.
  [Breaks and hidden content](/content/misc#hidden-content).
- **Status colours and active accent text:** the default error input moves
  to red (`oklch(48.3% 0.167 26deg)` light, `oklch(80% 0.12 26deg)` dark)
  and light warning to amber (`oklch(55% 0.12 70deg)`). `--cirth-primary-active`
  enforces a contrast floor so active links and ghost controls stay
  at least 4.5:1 on every surface, notices and dialogs included.
  [Colors](/colors).

## To v0.17.0, from v0.16.x

No class or selector is renamed; the defaults move. The accent turns magenta and the
neutrals near grey, the page is near white or near black, surfaces and edges
come from four named levels and three named edges, type comes from roles, the
primary is always the heaviest action, every corner takes one of two radii by
what it is, space between elements comes from their relation rather than from
margins they carry, and a checkbox or radio draws its mark inside its target.
The `playroom` preset is replaced by `material`, `metro` is added, `.grid`
and `.row` divide the layout work between card collections and lines that
fill, and the print rules are back inside every build, which removes the
separate print stylesheets. Each observable change has a spec
in the repository's `specs/` directory.

### Colour

| If you | Then |
| --- | --- |
| Relied on the default copper accent | The default accent is magenta, hue 324°: `#b431c1` in light, `#c638d4` in dark. To keep the v0.16 accent, set `--cirth-primary: light-dark(oklch(52.7% 0.107 44), oklch(65.7% 0.134 44))` on `:root` |
| Set `--cirth-primary` yourself | Nothing: every accent role derives from it, under `prefers-contrast: more` too, where four of them used to return to the default accent's hue |
| Relied on the default status colours | Success, warning and error moved hue and step. To keep the v0.16 values, set `--cirth-success: light-dark(oklch(52.7% 0.115 153), oklch(65.7% 0.144 153))`, `--cirth-warning: light-dark(oklch(48.3% 0.084 89.5), oklch(70% 0.122 89.5))` and `--cirth-error: light-dark(oklch(44% 0.151 22), oklch(74.3% 0.133 22))` |
| Relied on the warm canvas | The canvas takes the neutral hue, 132°, and its ends move (see Surfaces and edges). For the v0.16 tint, set `--cirth-canvas: light-dark(oklch(97.3% 0.006 44), oklch(20.15% 0.0225 280))`; every level and edge follows it |
| Matched the neutral inks by value | The inks are compiled near-greys at hue 132°, with no single input. Read `--cirth-ink`, `--cirth-ink-strong` or `--cirth-muted-color` rather than copying a value |

### Surfaces and edges

| If you | Then |
| --- | --- |
| Override `--cirth-canvas` | Nothing: every surface level and every edge follows it |
| Override `--cirth-card-background-color`, `--cirth-code-background-color`, `--cirth-dropdown-background-color` or `--cirth-popover-background-color` | Still works. To move a whole level, override `--cirth-surface-raised`, `-recessed` or `-overlay` instead |
| Rely on fields being darker than the page | A field now paints the surface it sits on, `--cirth-surface`; set `--cirth-form-element-background-color` to give every field a fill of its own |
| Use `--cirth-form-element-active-background-color` | Removed: focus no longer changes a field's fill |
| Paint your own container background and put fields in it | Set `--cirth-surface` on it to the same colour |
| Read `--cirth-table-border-color` as the card's edge | It is the separator now; `--cirth-card-border-color` sits between the separator and the control edge unless you set it |
| Count on the modal having no shadow | It takes the overlay shadow; set `--cirth-modal-box-shadow: none` |
| Read `--cirth-box-shadow` as seven layers | It is three: a one-pixel highlight on the top edge, transparent in light, a contact shadow and an ambient one |
| Rely on cards having no shadow | A card casts one faint contact layer; set `--cirth-card-box-shadow: none` |
| Set `--cirth-box-shadow: none` to flatten the page | Set `--cirth-card-box-shadow: none` too |
| Matched your own surfaces to the canvas by value | The light canvas is near white (L 0.978) and the dark one near black (L 0.165); read `--cirth-canvas` or a level token rather than a colour |
| Read `--cirth-primary-text` as exactly `--cirth-primary` | It is the accent held within what every surface level can carry: lightness at most 0.52 in light and at least 0.72 in dark, then luminance capped for 4.5:1 |

### Type

| If you | Then |
| --- | --- |
| Set `--cirth-letter-spacing-tight` or `-snug` | Removed. Set `--cirth-tracking-optical` (0 turns the correction off), or `--cirth-letter-spacing` on one heading |
| Relied on `h1`, `h2` or `h3` growing with the viewport | Content headings are now 28px, 24px and 20px. Set `--cirth-font-size` on the heading that needs another size; for a hero, set it to `var(--cirth-display-font-size)` |
| Relied on the 650 default heading weight | Set `--cirth-heading-font-weight: 650`; the new default is 600 |
| Relied on headings at 700 | Set `--cirth-heading-font-weight` and `--cirth-title-font-weight` |
| Relied on buttons, summaries or terms at 600 | Set `--cirth-font-weight` on them |
| Styled column heads as body text | They are metadata now (13px, medium, muted); set `font-size` and `color` on `thead th` |
| Relied on the heading colour fade from h1 to h6 | Set `--cirth-h1-color` … `--cirth-h6-color` |
| Read `--cirth-code-color` as the muted ink | It is the body ink |

### Controls

| If you | Then |
| --- | --- |
| Relied on the dark filled `.secondary` button | It is tonal now; set `--cirth-secondary-surface`, `-surface-active`, `-on-surface` and `-border` to the old values |
| Relied on full-width submit buttons | Add `width: 100%` to them, or place them in a `.grid` |
| Set `--cirth-opacity-disabled` or `--cirth-form-element-disabled-opacity` | Removed. Disabled controls take `--cirth-disabled-surface` and `--cirth-disabled-color` |
| Set `--cirth-form-element-active-border-color` or the valid/invalid `-active-border-color` tokens | Removed: an edge keeps its colour on focus, and the ring (`--cirth-form-element-focus-color`, rebound by each state) carries the focus |
| Set `--cirth-group-box-shadow-focus-with-button` or `-with-input` | Removed: a group draws one outline ring around the row |
| Styled a focus ring through `box-shadow` | Focus is an `outline` with `outline-offset: var(--cirth-outline-offset)` |
| Styled inline `code` expecting the chip | Set `padding`, `background` and `display: inline-block` on it |
| Expected an enabled button to stay still while pressed | Set `--cirth-control-press-offset: 0px`; the tonal active state remains |
| Relied on 2px checkbox and radio borders | Set `--cirth-border-width` on `[type="checkbox"], [type="radio"]` |
| Expected a checkbox or radio drawn edge to edge at 24px | The box is still 24px and is the target; the mark drawn inside it is 20px. Set `width` and `height` to `1.75em` on the input for the old drawn size |
| Relied on the thick ring of a checked radio | A checked radio is the accent with a dot in `--cirth-primary-on-surface`; nothing to set |
| Laid out a checkbox or radio label with `display: flex` or `grid` | A label that starts with its checkbox or radio now hangs its wrapped lines under the first word; set `padding-inline-start: 0` and `text-indent: 0` on a flex or grid label |
| Drew your own edge on a checkbox or radio with `border-color` | The edge is an inset ring of `--cirth-border-color`; the border is a transparent band. Set `--cirth-border-color` instead |

### Radii

| If you | Then |
| --- | --- |
| Relied on the 4px control and 6px container defaults | Set `--cirth-border-radius: var(--cirth-radius-sm)`; the derived container radius returns to 6px |
| Relied on the pill search field or search group | Search takes the control radius. To keep the pill: `[type="search"], [role="search"] { --cirth-border-radius: var(--cirth-radius-pill); }`, plus `.group [type="search"] { --cirth-border-radius: inherit; }` for a search field inside a generic group |
| Relied on popovers at the control radius | They take the container radius, as a dialog does; set `border-radius: var(--cirth-border-radius)` on `[popover]` |
| Relied on block code at the control radius | It takes the container radius; set `pre { border-radius: var(--cirth-border-radius); }` |

### Space between elements

| If you | Then |
| --- | --- |
| Zeroed `margin-bottom` on a Cirth element to remove its space | Zero `margin-block-start` on the element after it, or `margin: 0` on both |
| Built a flex or grid row out of Cirth blocks (`article`, `label`, `fieldset`, fields, paragraphs) | Give the row `gap` and its children `margin: 0`: the second item would otherwise take the element step as a vertical offset |
| Relied on space after a `div` wrapper | A `div` is not a flow block; put the space on the wrapper, or use a block element |
| Set `--cirth-typography-spacing-top` on a heading | Removed. Set `margin-block-start` on the heading, or change `--cirth-flow-section` or `--cirth-flow-group` |
| Relied on 4px between list items | Items are a line apart (`--cirth-flow-line`, 8px at the default) |
| Set `--cirth-spacing` | Nothing: every step of the flow follows it |

### Presets

`playroom` is removed, with no alias, and `material` takes its place as the
preset that overrides broadly. The two are not the same design: `material`
is Material Design 3's baseline scheme, not a recolouring of `playroom`.

| If you | Then |
| --- | --- |
| Load `dist/presets/playroom.min.css` or import `@cirthcss/cirth/presets/playroom` | Load `dist/presets/material.min.css` or import `@cirthcss/cirth/presets/material`, or keep the values you want from the old file in a stylesheet of your own |
| Relied on `playroom`'s rounded system face, 20px flow or 300ms easing | `material` sets none of them: it uses Roboto, the default flow and 200ms. Set `--cirth-font-family`, `--cirth-spacing` or `--cirth-transition` yourself |
| Use `plain` | Nothing changes |

```html
<!-- before -->
<link rel="stylesheet" href="dist/presets/playroom.min.css">

<!-- after -->
<link rel="stylesheet" href="dist/presets/material.min.css">
```

### Grid and row

`.grid` now lays out collections of cards: aligned columns at least `16rem`
wide (was `12rem`) and never more than three. `.row` lays out lines that
fill: its children wrap by their own width, from `12rem`, instead of
switching at `768px`.

| If you | Then |
| --- | --- |
| Lay out cards with `.grid` | Nothing to do: they come out wider, at most three to a row. For more, smaller columns, set `--cirth-grid-min-column` and `--cirth-grid-max-columns` on that grid |
| Lay out form fields or controls with `.grid` | Use `.row`: its lines fill, and `.full-line` gives one field a line of its own |
| Relied on `.row` keeping every child on one line from `768px` up | It wraps when a child would get less than `12rem`; set `--cirth-row-min-column` lower to keep more on one line |
| Relied on `.row` stacking its children below `768px` | It stacks when the row is narrower than two children at `12rem` plus a gap; set `--cirth-row-min-column` higher to stack sooner |

```html
<!-- before: fields in a grid -->
<div class="grid">
  <label>City<input name="city"></label>
  <label>Postcode<input name="postcode"></label>
</div>

<!-- after -->
<div class="row">
  <label>City<input name="city"></label>
  <label>Postcode<input name="postcode"></label>
</div>
```

### A themed shadow host themes its tree

`data-theme` on a shadow host now themes the Cirth stylesheet loaded inside
its shadow root, in every build. Before, a dark host left the default and
classless builds without their derived tokens, and the scoped builds
ignored it.

| If you | Then |
| --- | --- |
| Put `data-theme` on an element inside the shadow root to work around this | Nothing to change: it still wins for its subtree. You can move it to the host |
| Relied on a scoped build ignoring a `data-theme` on its shadow host | Remove the attribute from the host, or set the scheme you want on the `.cirth` wrapper, which wins |

### Print is part of every build; the print stylesheets are removed

The print rules are back inside every build, last, under `@media print`. A
page that links only the build now prints with them: black ink on white in
either colour scheme, flat surfaces, link destinations spelled out.

The separate print stylesheets are **removed** in v0.17.0, with no
deprecation release. Four files and their minified copies are gone, and so
are four package exports:

| Removed export | Removed files |
| --- | --- |
| `@cirthcss/cirth/print` | `dist/cirth.print.css`, `dist/cirth.print.min.css` |
| `@cirthcss/cirth/classless/print` | `dist/cirth.print.classless.css`, `dist/cirth.print.classless.min.css` |
| `@cirthcss/cirth/scoped/print` | `dist/cirth.print.scoped.css`, `dist/cirth.print.scoped.min.css` |
| `@cirthcss/cirth/classless/scoped/print` | `dist/cirth.print.classless.scoped.css`, `dist/cirth.print.classless.scoped.min.css` |

How each use fails after the upgrade:

- **An import through the package** (`@import "@cirthcss/cirth/print"` or
  `import "@cirthcss/cirth/print"`) stops resolving. Your bundler or Sass
  reports that the package does not export `./print`, and the build stops.
- **A `<link>` to a CDN or a copied file** answers 404 for any version from
  v0.17.0. Nothing reports it on screen: a `media="print"` stylesheet that
  fails to load is skipped quietly. Printing still works, because the build
  carries the same rules.
- **A copy you vendored** from an earlier version keeps loading. It restates
  rules the build now has, so it changes nothing printed; delete it anyway
  so it cannot drift from the build.

The migration is to delete that one line:

| If you | Then |
| --- | --- |
| Import `@cirthcss/cirth/print`, `/classless/print`, `/scoped/print` or `/classless/scoped/print` | Delete the import. The build you already import prints the same |
| Link `cirth.print.min.css` or another `cirth.print*` file | Delete the `<link>`, and its SRI digest if you keep them together |
| Print with your own `@media print` rules | Nothing to do: rules outside Cirth's layer still win over its print rules |
| Relied on a page printing without any of Cirth's print rules | Override the ones you do not want in your own `@media print` rules |

```html
<!-- before -->
<link rel="stylesheet" href="cirth.min.css">
<link rel="stylesheet" href="cirth.print.min.css" media="print">

<!-- after -->
<link rel="stylesheet" href="cirth.min.css">
```

## To v0.16.0, from v0.14.x

The public class list stays the same. Every stylesheet now keeps its rules
in a cascade layer, the accent token families use role names, and containers
and modals size continuously instead of stepping through a shared viewport
table. Check the cases below if other CSS on your page relied on Cirth
overriding it, if your CSS overrides an accent role, or if you depended on
the old layout details.

### Cirth's rules are in a cascade layer

Every build, print sheet and preset now wraps all of its rules in
`@layer cirth`. CSS outside a layer beats it whatever its specificity and
wherever it loads, so an override no longer has to match or out-weigh
Cirth's selector. Nothing inside Cirth moved: the rules, their order and
their weight are the ones the previous release shipped, and build, preset
and print sheet still load in that order.

What changes is everything on the page that is not Cirth. Anything that
used to lose to Cirth on specificity or on loading order now wins:

| If you… | Now | Do this |
| --- | --- | --- |
| Load a stylesheet *before* Cirth so Cirth overrides it (a reset, legacy base styles, a third-party widget's theme) | That stylesheet beats Cirth wherever they overlap | Put it in a layer ordered before Cirth's: `@layer legacy, cirth;` then `@import url("legacy.css") layer(legacy);` |
| Embed a scoped build in a page with its own global CSS | The host's unlayered rules win inside `.cirth`; the prefix no longer out-weighs a host `button { … }` | If the host CSS is yours, layer it the same way. If it is not, mount the widget in a shadow root |
| Rely on `[hidden]` or `.sr-only` beating your own element rules | Your `display` or `position` wins | Exclude the state in your selector, e.g. `nav ul:not([hidden])` |
| Have a layout rule that reaches a popover by accident, e.g. `.panel > :last-child { margin-bottom: 0 }` | It beats the popover's own centring, and the open panel slides to an edge | Leave popovers out: `.panel > :last-child:not([popover])` |
| Rely on Cirth's reduced-motion or print pass to neutralize your own animations or screen styles | They no longer reach your rules | Write your own `@media (prefers-reduced-motion: reduce)` or `@media print` rules |
| Wrote `.cirth`-prefixed, repeated-class or `:root:not(…)` selectors to beat Cirth | Nothing breaks | Optional: simplify them |
| Import Cirth into a layer yourself, `@import … layer(cirth)` | Nothing breaks: Cirth nests as `cirth.cirth` and sorts where `cirth` does | Optional: switch back to a plain `<link>` |
| Load a preset with a scoped build | The preset now applies inside `.cirth`; before, it silently did nothing | Remove any workaround that copied preset values onto the wrapper |

If you use layers of your own, state their order before Cirth loads, for
example `@layer reset, cirth, components;`, so that it does not depend on
which stylesheet the page happens to load first. See
[Cascade layers](/customization#cascade-layers) for the full model and the
CDN and npm forms.

### Accent tokens are named by role

`primary`, `secondary` and `contrast` still identify the three public colour
groups, and `--cirth-primary` remains the input that retunes the accent.
Their downstream tokens now say what they paint before naming a state. This
brings them into the `text` / `border` / `active` / `surface` vocabulary
already used by the error, success and warning families.

If your theme overrides a downstream accent token, rename it with this map;
the values and relationships have not changed:

| Before | After |
| --- | --- |
| `--cirth-secondary` / `--cirth-contrast` | `--cirth-secondary-text` / `--cirth-contrast-text` |
| `*-background` | `*-surface` |
| `*-hover` | `*-active` |
| `*-hover-background` | `*-surface-active` |
| `*-hover-border` | `*-border-active` |
| `*-hover-underline` | `*-underline-active` |
| `*-inverse` | `*-on-surface` |

`--cirth-primary-text` is the new derived text role; it follows the unchanged
`--cirth-primary` input. The `.secondary` and `.contrast` classes are also
unchanged: this is a custom-property migration, not a markup migration.

`--cirth-primary-on-surface` remains an explicit light-or-dark ink rather
than deriving from `--cirth-primary`. Existing themes only rename their
`--cirth-primary-inverse` override; a light accent still needs a deliberately
dark on-surface value. The available relative-color threshold cannot make
that choice reliably across hues, and `contrast-color()` is outside Cirth's
browser floor.

### Container gutters have their own token

`.container`, `.container-fluid`, and the classless `header`/`main`/`footer`
landmarks now use `--cirth-container-gutter`, whose default is
`clamp(1rem, 4%, 3rem)`. Changing `--cirth-spacing` no longer changes their
inline gutter; it remains the flow knob: prose rhythm, section margins and
grid gaps. (Control and card padding have never followed it either; see
[Spacing and layout](/customization#spacing-and-layout) for which tokens do
and which deliberately do not.)

Move an intentional page-gutter override to the new role token:

```css
/* before */
:root { --cirth-spacing: 1.5rem; }

/* after */
:root { --cirth-container-gutter: 1.5rem; }
```

### `.breakout` belongs directly to `.container`

The selector is now `.container > .breakout`, backed by named `content` and
`full` grid lines. This prevents the utility from unexpectedly spanning an
unrelated grid. If an existing breakout is wrapped, put the class on the
direct child or move `.container` to the element that owns the content:

```html
<!-- before: the figure is not a direct grid item -->
<section class="container">
  <div><figure class="breakout">…</figure></div>
</section>

<!-- after -->
<section class="container">
  <figure class="breakout">…</figure>
</section>
```

Code that used `.breakout` as a generic `grid-column: 1 / -1` utility outside
`.container` needs a local rule instead. That broad behavior was never the
documented purpose of the class and is no longer global.

### Modal width has one runtime cap

The modal card no longer switches between the old `sm` and `md` widths. It
uses the available width up to `--cirth-modal-max-width` (default `43.75rem`):

```css
:root {
  --cirth-modal-max-width: 36rem;
}
```

No HTML changes are required. Override the token only if the former stepped
widths were part of your design.

## To v0.14.0, from v0.13.x

One behaviour change, on an attribute that was doing more than it says.

### `aria-busy` no longer blocks interaction

`aria-busy="true"` set `pointer-events: none` on buttons and links, so a
busy control could not be clicked. It could still be activated with Enter
or Space, because CSS cannot reach keyboard activation, so the protection
covered the pointer and left the keyboard open, which is worse than not
having it: the behaviour differed by input method and nothing announced it.

`aria-busy` is a status. It tells assistive technology that a region is
being updated, and that is all it means now.

```html
<!-- before: interaction stopped for a mouse, not for a keyboard -->
<button type="submit" aria-busy="true">Saving…</button>

<!-- after: say what you mean -->
<button type="submit" aria-busy="true" disabled>Saving…</button>
```

Set `disabled` when the action starts and remove it when the action
settles. For a control that is not a native button, use
`aria-disabled="true"` and have its script ignore pointer and keyboard
activation alike: `aria-disabled` describes the state, it does not enforce
it.

This line of documentation still covers v0.13.0: nothing above changes the
token surface, the build layout or the class list that v0.13.0 introduced,
so the switcher keeps one entry for both.

## To v0.13.0, from v0.12.x

Two behaviour changes. Neither touches your markup, and one of them is a
line you have to add.

### Print is a separate stylesheet

The `@media print` pass no longer rides inside the main build. A page that
links only `cirth.min.css` now prints with no pass at all: the same
untreated output you would get from a page that never had it.

```html
<!-- before -->
<link rel="stylesheet" href="cirth.min.css">

<!-- after -->
<link rel="stylesheet" href="cirth.min.css">
<link rel="stylesheet" href="cirth.print.min.css" media="print">
```

Load it after the main build: the pass wins over the component rules it has
to outrank by source order, exactly as it did inside the bundle. Each build
has its matching sheet: `cirth.print.classless.min.css`,
`cirth.print.scoped.min.css`, `cirth.print.classless.scoped.min.css`, or,
from npm, `@cirthcss/cirth/print` and its `classless`/`scoped` variants.

It moved because print styling is around 900 B gzipped that is never needed
to paint the screen. Kept in the bundle it was charged to every visitor on
the first round trip, including the ones who never print; as a separate
sheet whose media query does not match the display, the browser fetches it
at low priority.

### A `:root` override now reaches into forced-scheme subtrees

Nothing to change if you customize at `:root` and let the page follow one
scheme; that case only got more predictable. This matters if you force a
scheme somewhere inside the page with `data-theme`.

Before, every colour was declared on the element carrying the attribute, so
a `:root` override stopped at the edge of that subtree, and this page told
you to repeat it there. The scheme differences now live once at the root as
`light-dark()` pairs, so the override carries in:

```html
<div data-theme="dark">…</div>
```

```css
/* before: applied outside the subtree, not inside it */
/* after:  applies everywhere, including inside */
:root {
  --cirth-primary: #2563eb;
}
```

If you were relying on the old behaviour (an override that deliberately
did *not* reach a forced-scheme widget), scope it to say so:

```css
:root:not([data-theme="dark"]) {
  --cirth-primary: #2563eb;
}
```

That selector is more specific than a plain `:root`, so it still wins, and
it is the same one the light scheme uses.

To vary a token by scheme, write the pair rather than two rules:

```css
:root {
  --cirth-primary: light-dark(#2563eb, #93c5fd);
}
```

The pair is resolved wherever the token is used, against the color scheme in
effect at that point, so one line covers the page and any subtree that
forces a scheme. See
[Colour schemes and themes](/themes#light-and-dark).

### The presets are renamed and redesigned

`cobalt` and `coral` are gone, replaced by `plain` and `playroom`. The
exports go with them:

```html
<!-- before -->
<link rel="stylesheet" href="dist/presets/cobalt.min.css">

<!-- after -->
<link rel="stylesheet" href="dist/presets/plain.min.css">
```

```js
// before
import "@cirthcss/cirth/presets/coral";

// after
import "@cirthcss/cirth/presets/playroom";
```

There is no drop-in equivalent of either old preset, and the new pair is
not a recolouring of the old one: they were redesigned around who they are
for (gh#86). `plain` is the conventional application baseline: reach for
it where you reached for `cobalt`. `playroom` is softer and more expressive
than `coral` was, with large radii, a rounded face and springy motion.

If you were depending on the exact colours of either, the honest migration
is to copy the values you cared about out of the old file and set them
yourself, which is now a much shorter list than it used to be, since the
accent's hover, focus and underline derive from `--cirth-primary`.

### `.outline` buttons have a surface now

An outline button used to be transparent. It paints `--cirth-canvas`, the
page surface, and tints it on hover. Nothing changes where one sits on the
page, which is most places, but on a card, a coloured band or a header it
used to show the backdrop through and now does not.

If transparent was what you wanted, that is `.ghost`: no surface, no
border, and a hover that tints its background with its own colour group.
It is the right variant for an icon button in a header or a toolbar, and it
is what this documentation site's own theme toggle uses.

```html
<!-- a quiet button that keeps a surface -->
<button type="button" class="outline">Cancel</button>

<!-- a quiet button that has none -->
<button type="button" class="ghost">Dismiss</button>
```

One related fix: `[type="reset"].outline` used to come out with the
secondary colours whether or not it asked for them. It takes the primary
group now, and `.outline.secondary` still gets secondary.

### Form fields answer the pointer

`input`, `select` and `textarea` had no `:hover` at all. They do now: the
border moves toward the field's own ink, which is deliberately not the
focus treatment. Nothing to change unless you were relying on a field
looking identical whether or not the pointer was over it; `[readonly]` and
`[aria-invalid]` fields are left alone.

### While you are here

Neither of these is breaking, but both change what you have to write:

* **The accent is an input.** Setting `--cirth-primary` now retunes the
  background, hover, focus and underline tint with it. If you were setting
  all of them to keep them in step, you can delete every line but the first,
  unless you meant them to diverge, in which case they still do.
* **Status colors exist.** `--cirth-error`, `--cirth-success` and
  `--cirth-warning` drive the validation borders, the meter readings, the
  `<ins>`/`<del>` inks and status surfaces. Retuning a status treatment used
  to mean finding each consumer; now it is one token per family. `<mark>`
  follows `--cirth-primary` instead: relevance no longer borrows the warning
  family.
* **`--cirth-canvas` is new**: the page surface as a value of its own.
  `--cirth-background-color` is the slot components paint through: a
  button rebinds it to its own fill, so it was never a reliable way to
  refer to *the page*. It defaults to `--cirth-canvas` now. If you set the
  page colour, set the canvas; if you were setting
  `--cirth-background-color` at `:root`, it still works, but anything
  tinting toward the page will follow the canvas instead.
* **`--cirth-size-*` and `--cirth-outline-width-*` are gone**, both exact
  duplicates of scales that remain. Use `--cirth-space-*` for spacing,
  `--cirth-font-size-md` where the old `--cirth-size-4` stood in for the
  base text size, and `--cirth-border-width-*` for stroke widths.

## To v0.11.0, from v0.10.x

Three removals. All three replace CSS that could not do its job with
platform features that can, so in each case there is less to write, not
more.

### `[data-tooltip]` is gone

The attribute renders nothing now. Markup that uses it keeps working as
ordinary content, but the tooltip text, which lived inside the attribute,
is not displayed at all.

It was removed because it could never be accessible: the message was drawn
with `content: attr()` on a pseudo-element, which is not reliably exposed
to assistive technology, cannot be referenced with `aria-describedby`, does
not render at all on replaced elements like `<input>`, and cannot be made
dismissible without JavaScript. It looked like a tooltip to sighted mouse
users and was invisible to everyone else.

```html
<!-- before -->
<button data-tooltip="Saved to your library">Save</button>

<!-- after -->
<button type="button" popovertarget="save-hint" aria-describedby="save-hint">
  Save
</button>
<span id="save-hint" popover>Saved to your library.</span>
```

The message is now a real element with a real id, so `aria-describedby`
reaches it even while it is closed. See [Popover](/components/popover),
and note that it opens on activation rather than hover, which is a
deliberate difference and not a limitation to work around.

If the text is essential, put it in the page instead. A popover is
supplementary by design.

### The modal's JavaScript hooks are gone

`.modal-is-open`, `.modal-is-opening`, `.modal-is-closing` and
`--cirth-scrollbar-width` no longer exist. A script that still toggles
those classes keeps working: they simply do nothing, so nothing breaks
on upgrade. What changes is that you can delete that code:

```js
// before
dialog.showModal();
document.documentElement.classList.add("modal-is-open", "modal-is-opening");
document.documentElement.style.setProperty(
  "--cirth-scrollbar-width",
  `${window.innerWidth - document.documentElement.clientWidth}px`,
);

// after
dialog.showModal();
```

The page stops scrolling on its own, and the dialog animates itself in.
[Modal](/components/modal) has the detail, including the one thing that
did not survive: the closing animation now runs only in Chromium, because
animating an element *out* of the top layer needs a property no other
engine ships yet.

### A `:root` override of a color token now applies

This one breaks by starting to work. Overriding a color from `:root` used
to do nothing: the scheme roots outweighed it, whatever the loading order.
An override written, found ineffective and left in the codebase therefore
takes effect on upgrade.

```css
:root {
  --cirth-primary: #2563eb; /* ignored before v0.11, applied now */
}
```

Search your stylesheets for `--cirth-` before upgrading. Two
things to know: a bare `:root` override now applies to **both** color
schemes, and anything written against the old workaround
(`:root:not([data-theme="dark"])`, `[data-theme="dark"]`) is more specific
and keeps winning. [Colour schemes and themes](/themes#light-and-dark)
covers overriding one scheme at a time.

### The browser floor moved

To Chrome 123, Firefox 130, Safari 18.2, roughly 78% of global browser
usage, up from the previous line's floor but no longer covering Safari
17.x and older. The features the removals above depend on (`popover`,
`@starting-style`, `scrollbar-gutter`, `:has()`) are why.

If you support older browsers, stay on the `up to v0.10.0` line: it is
still published, still documented, and `0.10.0` remains installable.

```sh
npm install @cirthcss/cirth@0.10.0
```
