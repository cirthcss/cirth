# Application patterns

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 10; maintainer decision of 2026-12-06 |
| Status | Implemented in the working tree, 2026-12-20, uncommitted: the popover families, the keycap (colours chosen by the maintainer the same day), `.skeleton`, `.avatar` and `.pagination`; the styled select since 2026-12-12 ([dropdown removal](dropdown-removal.md)). Open: the component pages and the empty state recipe (documentation phase). Draft of 2026-12-06, amended 2026-12-20 |
| Baseline | `a8cb8ff8e` on `docs/recipes-page`, package 0.17.0, `dist/cirth.min.css` `01c20cb1…387a9aa3`, with [application presets](application-presets.md) in the working tree; the draft's baseline was `dd2799b1f`, `f32d8009…4b1c38` |
| Breaking | 💥 Yes, visually: `kbd` and the `select` picker change presentation, and the busy spinner yields to placeholders (amended 2026-12-20: the anchored `hint` of the draft was withdrawn on 2026-12-17, Cirth anchors no popover). Additive: three classes (classes builds) and the status families on popovers |
| Related / supersedes | Builds on [page notices](page-notices.md) and [passive badges](passive-badges.md) (branch †); motion from [motion system](motion-system.md); depth from [depth and light](depth-and-light.md); tabs left the core with [navigation and links](navigation-and-links.md) |

Following the maintainer, every pattern an application expects that CSS
can carry and that degrades well enters the core: loading placeholders,
avatars and pagination as small classes; keyboard keys, a styled native
select and one popover surface as defaults; empty states as a recipe. A
component whose value is a behavior that neither HTML nor the browser
provides, such as a toast, stays out of the core: it is a candidate for the
planned add-on library of web components.

## Scope and API review

Outcome per pattern:

| Pattern | Need | Native default | Existing primitive | Recipe | Outcome |
| --- | --- | --- | --- | --- | --- |
| Notification (toast) | Outcomes of an action, not tied to a place in the page | No element | `.notice` and a family-tinted popover give the look | | **Out of the core** (maintainer, 2026-12-07): its value is a behavior (timing, queueing, dismissal, announcement) that neither HTML nor the browser provides, and CSS would only carry placement and an entrance. A candidate for the web components add-on |
| Loading placeholder (skeleton) | Lists and cards while data loads | `[aria-busy="true"]` draws a spinner, not a shape | None | A shimmer block in every application | **Core: `.skeleton`** |
| Avatar | People in tables, menus, comments | `img` | None | Round, sized, with initials | **Core: `.avatar`** |
| Pagination | Tables and lists | A horizontal `nav` with `aria-current` | The nav look is a menu bar, not page numbers | Compact squares with a filled current page | **Core: `.pagination`** |
| Keyboard key | Shortcuts in menus and help | `kbd` is styled today | | | **Native default**: a keycap |
| Styled select picker | Selects in forms and toolbars | `select` with `appearance: base-select` | | | **Native default** where supported and the primary pointer is fine; the system picker elsewhere |
| Empty state | First use, no results | | `.card` | A centred message, an icon, one action | **Recipe** |
| Popup, tooltip, toast-like message in a popover | One floating surface for every short overlay | `[popover]` (`auto`, `hint`) is styled today, centred | The notice families (`.success`, `.warning`, `.error`) | A tinted popover in every application | **Native default** for the surface; the **existing family classes** gain the popover as a carrier |
| Tooltip opened by hovering (`interestfor`) | | Above the floor | | | Out of scope for now; a `hint` popover opened by its invoker is the tooltip at the floor |

API cost: three classes, each one opt-in for one responsibility, in the
classes builds only (like `.notice`); no token. No new class name
for popovers: `.success`, `.warning` and `.error` already name the status
families on `.notice` and `.badge`, and gain the popover as a carrier
(classes builds). `.danger` stays the destructive button. Motion and depth
come from the tokens of specs 3 and 4.

## Contract

### Popover surface

One style for every short floating surface: a popup, a tooltip, a
message shown like a toast.

- **Neutral.** `popover="auto"` (a bare `popover`) and `popover="hint"`
  keep today's styled surface, with the materials of
  [depth and light](depth-and-light.md) (the overlay level mixed at
  `--cirth-floating-background-mix`, the rim, level 3) and the menu pattern
  of the motion spec. Its padding, 8px by 12px at the default, is two steps
  of the spacing scale (`--cirth-space-2` by `--cirth-space-3`), so it
  follows `--cirth-component-spacing` (amended 2026-12-20, design;
  [base size](base-size.md)); its width cap (`--cirth-popover-max-width`,
  `metrics.base(480px)` at most) fits one line of hint as well as a short
  panel. `popover="manual"` stays unstyled by default, as today: it belongs
  to application chrome and to tooling overlays that a library must not
  redecorate.
- **Families.** `.success`, `.warning` and `.error` on a popover of any
  kind, `manual` included, give it the family's surface, edge and text
  roles, as on a notice: an opaque tint mixed into the overlay level, the
  family's edge, the family's text (≥ 4.5:1), no rim and no translucency
  (a tinted surface takes neither; the rim amended below). On a `manual` popover the class is the
  author's opt-in to the surface, so a toast-like message is
  `<div popover="manual" class="success">`. As implemented (amended
  2026-12-20, design): the tint is the notice's, shared in
  `helpers/_tint.scss`, mixed in dark into the overlay level instead of a
  card's; opaque and without the blur; the popover's shadow, the rim
  included, as on the neutral popover, so a preset that sets the overlay
  shadow sets it for both; the family classes join the popover selector at
  zero weight (`[popover="manual"]:where(.success, .warning, .error)`), so
  every popover rule keeps one attribute's weight, and the families' rule
  matches that same set, so an unknown `popover` value takes neither surface
  nor tint (CSS review); in forced colours every popover is the same Canvas
  box, and the state is in the words. Classes builds only.
- **Placement.** A popover is centred in the viewport, as today, a `hint`
  included. An author who wants it beside its invoker sets `position-area`
  (and, where needed, an anchor); Cirth adds no placement and leaves the
  browser's behaviour as it is (amended 2026-12-17, maintainer: the draft
  anchored every `hint` below its invoker).
- **Motion.** A popover enters with the menu pattern of the motion spec. A
  `hint` grows from its top edge (`transform-origin` at its top), the side
  that faces an invoker above it (2026-12-17, implemented). The family
  surfaces take the same motion as the neutral one, a `manual` popover with
  a family included (2026-12-17, decided; it comes with the families).
- **Toasts.** Cirth gives a toast-like message its look and nothing else:
  when to show it, how long it stays, how messages queue, how it is
  dismissed and how it is announced belong to the application, or to the
  web components add-on.

### `.skeleton`

A placeholder that stands for content being loaded. It is presentation
only: the region being loaded carries `aria-busy="true"` and the
placeholders `aria-hidden="true"`.

- **When it is useful.** Only for content that arrives after the page: a
  `fetch` in a script, a partial update (in the manner of HTMX or Turbo), a
  server that streams the page in parts. A page the server renders whole
  has nothing to load and needs no placeholder.
- **What the loader does.** Whatever loads the content puts it in place of
  the placeholders and sets and removes `aria-busy`. CSS does neither.
- **Heights.** CSS cannot know the size of what will arrive. A text line
  keeps the line's height (below), so text that replaces it does not move;
  a block takes the expected content's size from the author (a height, an
  `aspect-ratio`), or the page shifts when the content arrives.

- **Fill.** The text color at 8% over the surface it sits on, so it reads
  as a shape on a card and on the canvas in both schemes (the recessed
  level is near black in the dark scheme and would read as a hole).
- **Shape.** A block takes its size from the author's width and height
  and the control radius. Text inside a placeholder gives it its width and
  is painted transparent and unselectable. A text line is `1lh` tall and
  paints a band `1em` high, centred, with rounded ends, so the line does
  not move when the content replaces it. How it follows the base (amended
  2026-12-20, design): the band is `1em` in a `1lh` of the text it stands
  for, so it follows that text's size; a block keeps the author's measures;
  the radius is the control radius, which the base does not move. As
  implemented: an empty placeholder is a block; one with text is masked to
  one band per line (a gradient `1lh` tall, so the band's ends are square,
  not rounded); a non-interactive inline element (`span`, `b`, `strong`,
  `em`, `i`, `small`, `code`) becomes an inline box so its bands follow its
  own lines (links are excluded and `text-decoration: none` is set, so an
  `<a>` with `aria-hidden="true"` is never encouraged to stay in the tab
  order, accessibility review 2026-12-23). A placeholder holds invented
  text, not content: its descendants are `visibility: hidden`, kept in the
  layout and out of the tab order (a link inside stayed visible and
  focusable, reviews of 2026-12-20). The control's corner is set at zero
  weight, so `.avatar.skeleton` keeps the avatar's circle and box; an avatar
  placeholder is kept empty so its circle is not clipped by the text mask.
  The shimmer's band is lighter in both schemes (toward the surface in
  light, toward the ink in dark); its keyframes are `cirth-skeleton-shimmer`.
- **Shimmer.** A lighter band crosses the placeholder every 1.5s, inside
  `prefers-reduced-motion: no-preference`; under `reduce` the placeholder
  is static.
- **With the spinner.** A busy region that contains a skeleton
  (`[aria-busy="true"]:has(.skeleton)`) draws no spinner, so a table, a
  list or a card being loaded shows one indicator and no generated box. A
  busy region without placeholders keeps its spinner, as today.
- **Forced colors.** Backgrounds are replaced, so each placeholder keeps a
  1px `GrayText` outline. As implemented (amended 2026-12-20): forced
  colours would paint the placeholder's text in `CanvasText`, readable
  invented text, so the placeholder sets the system's colours itself
  (`forced-color-adjust: none`): a whole `Canvas` box with a `GrayText`
  edge, its text unseen, the bands unmasked, and still: the shimmer's band
  and animation are removed after the motion block (the first build let
  them paint over the Canvas box, reviews of 2026-12-20).

### `.avatar`

An `img` or a `span` of initials, round, `object-fit: cover`, 24px square
by default with a negative block margin of `(1lh − 24px) / 2`, so it never
grows a table row or a menu row. Larger avatars take the element's own
size: `width` and `height` attributes on an `img`, an inline size on a
`span`. Initials are 45% of the avatar's width (container units, at least
10.8px by default), semibold, on the skeleton's fill: at 20px and 40%
they would be 8px. How it follows the base (amended 2026-12-20, design):
the default 24px is an object of the base, `metrics.base(24px)`, and the
margin stays `(1lh − size) / 2`; the initials' floor is a size of text,
`metrics.text(10.8px)`, so it keeps its ratio to the base as the avatar's
45% does at the default size. Inline
next to text it aligns to the capitals.

As implemented (amended 2026-12-20, design, after the reviews): every
avatar's block margins are `(base × --cirth-line-height − 24px) / 2`, the
line of text it sits in less the default avatar (−2px at 14px of text, 0 at
16px), and it is aligned to the line's top, so its margin box is the line
and the avatar is centred on it, whatever its own size (a first build used
`− size / 2` on the default avatar only: an `img` with `width="24"` then grew
its line, a larger avatar overlapped the lines around it, and in a flex row
it stretched to an oval or rose out of its area); in a flex or grid row it
is centred across the row (`align-self: center`) and does not shrink under
pressure (`flex-shrink: 0`, CSS and accessibility reviews 2026-12-23). In
forced colours a non-image avatar (excluding `.avatar.skeleton`, which keeps
its `GrayText` outline) draws a 1px `CanvasText` border so the circle does
not disappear with the background fill (UX review 2026-12-23). It aligns to
the line, not to the capitals of the text beside it. The initials are
`metrics.text(10.8px)`, 10.8px at 14px of text and 12.3px at 16px; container
units are dropped, since they resolve against an ancestor, never the avatar
itself, so a larger avatar of initials sets its own font size (and
`margin-block: 0` when placed flush in a tight container, since the default
negative margin still applies); an `img` with a `width` attribute, or a
`span` given an inline size, keeps its size and its own height in the line.

An `img` needs `alt`: the person's name, or empty when the name is written
beside it. Initials are `aria-hidden="true"` when the name is beside them;
alone, the `span` takes `role="img"` and `aria-label` with the name (a
generic `span` cannot carry a name).

### `.pagination`

A `nav` whose list holds page links. Each page is a link (`?page=2`), so
changing page is the browser's navigation; a table paged by a script keeps
the same look, and the paging is the application's.

- squares 32px tall (44px with a coarse pointer), at least as wide as
  tall, 4px apart; at narrow widths they wrap, 4px between lines. How they
  follow the base (amended 2026-12-20, design): the square is
  `metrics.base(32px)`, `max(metrics.base(32px), 2.75rem)` where any coarse
  pointer exists; the 4px between pages is geometry of one control (no dead
  space, D18), so it is `metrics.base(4px)`, not a step of the spacing
  scale; the colours are the tokens of [depth and light](depth-and-light.md);
- each 4px gap belongs to the link after it, through a transparent
  `::before` over the gap (the density rule: no dead space inside one
  control), so the hover never flickers along the row and a press in a gap
  opens the next page (D18: variant C leaves 9 to 12 of its 153px to no
  link);
- hover: the ink at 6% over the surface; the current page
  (`aria-current="page"`): the accent at 11% over the surface, strong ink,
  semibold;
- every link has a 1px edge on all four sides, transparent except on the
  current page, where it takes the accent's text role (≥ 3:1 on the card):
  the 11% fill alone reads 1.22:1 in the light scheme and 1.04:1 in the
  dark. In forced colors the current page's edge becomes `CanvasText`, so
  it reads as a box (variant C draws only a bottom edge, transparent
  outside forced colors, which curves on a rounded square);
- an ellipsis is a `span` holding "…" in a list item, the size of a
  square, muted, not focusable;
- the `nav` is named (`aria-label`); an unavailable previous or next page
  is an `a` without `href`, drawn disabled;
- a focused link paints above its neighbors, so its ring and halo are not
  covered.

As implemented (amended 2026-12-20, design): the gap is a padding on every
item after the first, covered by the link's transparent `::before`; the
figures are tabular; the horizontal navigation's insets, negative margins
and bottom edge are reset on `nav.pagination`; the rows wrap with 4px
between them. It keeps its own anatomy wherever it sits: the stacked
navigation (in an `aside` or a `details`) and the banner header's navbar
exclude it at zero weight, as the navbar excludes the breadcrumb (it turned
into a column with a current-item bar in an `aside`, CSS review). A page
under the pointer or focused keeps its ink (the link's hover colour reached
it); the current page keeps the corner (the navigation's current entry
squared it) and in forced colours its edge is `CanvasText`; the ellipsis is
muted; an unavailable page is `GrayText` in forced colours. The names of
`‹` and `›` are in the content (a visually hidden text), not an
`aria-label`, which a link without `href`, a generic element, may not
carry. A row of seven 44px pages does not fit a 390px card under a coarse
pointer: which pages show is the application's, and the documentation
recipe gives the window (UX review). Known limits (verification round,
2026-12-23): when a pagination wraps onto a second line, the first item on
the wrapped line still carries the 4px leading gap (`li + li`); an
unavailable `<a>` without `href` holding `.sr-only` text is exposed by
assistive technology as static text rather than a disabled control (to be
verified with screen readers in the documentation phase). Classes builds only.

### `kbd`

A keycap, as tall as the line less 2px (18px at 14px) so the line never
grows, at least as wide as tall so one character is square, 0.375em of
side padding, 0.75rem medium text, a radius two thirds of the control
radius (4px). The raised level, the control edge, and a 1px darker bottom
edge drawn inside the box, so it adds no height. Nested `kbd` (a
combination) keeps one cap per key.

As implemented (amended 2026-12-20, design; the colours by the maintainer,
open question 4): the text is `max(0.875em, var(--cirth-font-size-xs))`, as in
`src/content/_code.scss` (it follows the text around it and never goes
under the xs size, 12px at the default base), not 0.75rem; one em of it on
a line height of 1, `metrics.base(2px)` above and below and the 1px edge,
18.25px at 14px of text and 20px at 16px, never taller than the line less
2px; negative block margins of the padding and the edge take it out of the
line box, so a line, a heading or a table row keeps its height (at
`a8cb8ff8e` the key, with `metrics.base(4px)` by `metrics.base(8px)` of
padding, grew a 20px line to 23px and a 32px row to 35px); the side
padding is 0.375em, so a single key is square (18.8 by 18.25px); the
corner is code's, `min(control, --cirth-radius-sm)`, 4px; a `kbd` that
holds `kbd` draws no cap, and a key inside it keeps a single key's size
(`font-size: inherit`; it shrank to 0.875em of the cap around it); it sits
on the baseline. Colours (maintainer, 2026-12-20, B): the tokens
`--cirth-code-kbd-background-color` and `--cirth-code-kbd-color` become the
raised level and the strong ink, so the cap is light in the light scheme
and dark in the dark one; its edge is the control's, with a second line of
it inside the box at the bottom (an inset shadow, no height). At
`a8cb8ff8e` the tokens were the ink and the page colour, an inverted cap.

### Styled select

Under `@supports (appearance: base-select)` (Chrome 135, Safari 27; in
the suite Chromium 149 and WebKit 26.5, not Firefox 151) and
`@media (pointer: fine)`, for `select:not([multiple], [size])`, the select
and its `::picker(select)` take `appearance: base-select`:

- the closed select keeps the field look: its chevron is the field's
  background image, and the engine's `::picker-icon` is hidden; its text
  sits on the field's centre line at any height and padding, as a native
  select's does (`align-items: center`, 2026-12-17);
- the picker takes the overlay material of spec 3 from the popover's
  tokens (`--cirth-popover-*`, the floating mix and blur), which every
  build declares, so the classless builds have it too: the card's radius,
  a 4px inset, at least the select's width (`anchor-size(inline)`), at most
  20rem or the space available in height, with scrolling (amended
  2026-12-20, design: 320px at the default base, `metrics.base(320px)`, and
  the inset `metrics.base(4px)`, as in `src/forms/_basics.scss`);
- rows of 32px (44px with a coarse pointer anywhere), the navigation row,
  which follows the base, with the radius nested
  in the panel's (specs/nested-radii.md); hover and keyboard focus on one
  fill, the card bands' tint; the chosen option at medium weight with its
  check mark (`option::checkmark`) at its inline end, in the accent's text
  colour; `optgroup` labels at the meta size, muted; disabled options in
  the disabled colour;
- it opens with the menu's entrance and leaves on the small exit, with
  discrete transitions on `display` and `overlay`; under reduced motion
  it fades without moving. The motion blocks sit under `@supports` alone,
  so `check:dist` reads them as motion under `no-preference`;
- in forced colors it is `Canvas` without blur, and with more contrast or
  reduced transparency it is opaque.

Phones and tablets, whose primary pointer is coarse, keep the system
picker; so do engines without `base-select`, which read none of these
rules.

Where the picker is styled, the engine sizes a select whose width is not
set to the option it shows, not to its longest option. In a filter form,
where a select is as wide as its content, a floor of `8rem` keeps a short
choice from shrinking it to a stub, for a native select as well; beyond
the floor the width is the author's (2026-12-17, maintainer, open question
3). Not on every select: one that fills its line in a form needs none, and
with one it overflowed a 124px column at 320px; nor as
`min(8rem, 100%)`, which a joined group ignores in its own width and then
wraps its button (both measured on 2026-12-17).

### Empty state recipe

A card whose body centres a 24px icon, a short heading or strong lead and
one action; published as a recipe with its CSS.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| (The toast left the core on 2026-12-07; the rows on it stay as evidence.) The toast of variant C: corner placement, `min(24rem, 100% − 2rem)` wide, entrance, room at the end of `main`, 55px clear of the last control at 390px | Captures, `app.css` and `tools/check-corrections.cjs`, 2026-12-05; there the toast is a `popover="manual"` with its status inside | Chromium 149 | Verified (Chromium only), for the popover form |
| A status region inside a closed popover is `display: none` and may not be announced | `screen.html` and the accessibility review of the target, 2026-12-04 | Not run with a screen reader | Reported; the contract moves to a persistent region |
| `:not(:empty)` keeps the clearance while every message is `hidden` | The second draft of this spec | Review, 2026-12-06 | Invalid; the contract now counts visible messages |
| The persistent region, its channels, its clearance and focus kept clear of it at 1440, 390 and 320px and at 400% zoom | Not built | None | Reported |
| `[aria-busy="true"]` draws an inline-block `::before` on every element but form controls, `html` and `form`, a `table` included | `src/components/_loading.scss` | Source | Verified by reading |
| The progress bar's indeterminate loop sits in `no-preference` | `src/components/_progress.scss` | Source | Verified by reading |
| The recessed level is near black in the dark scheme | `captures/states/layered-dark.png` (the segmented track) | Chromium 149, 2026-12-05 | Verified (Chromium only) |
| An avatar of 2.25em would grow a table row to about 52px | Arithmetic on 14px text, as D9 for badges | None | Reported |
| `appearance: base-select`: Chrome 135, Safari 27, no Firefox | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |
| `appearance: base-select` in the suite's engines | `CSS.supports("appearance", "base-select")` and `::picker(select)`: true in Chromium 149 and WebKit 26.5, false in Firefox 151 | 2026-12-12 | Verified |
| The styled picker: rows of 32px, 5px from the select's edge (its border and the 4px inset), at least as wide as the field, radius nested in the panel's, the chosen option at 500, a disabled option in the disabled colour; the closed select 36px with one chevron; `multiple` and `size` untouched; the system picker with a coarse primary pointer | `tests/select-picker.spec.js`, new, default and classless builds; on `09edea832` it fails in Chromium and WebKit | Chromium 149, WebKit 26.5; Firefox 151 runs the parts that hold without the picker | Verified |
| A select with `appearance: base-select` sizes to the option it shows: 121px with "Production" chosen, 158px with "All environments", where the native select is 157px either way; `field-sizing: fixed` does not change it | `fsizing.cjs`, 2026-12-12 | Chromium 149, WebKit 26.5 | Verified; open question 3 |
| A styled select given a height and no block padding (the documentation's preset menu) drew its text at the top: with `appearance: base-select` the select is an inline flex box whose items align to the start; a native select centres its text | `tests/select-picker.spec.js`, a pixel scan of a 48px select: text rows 2 to 11 of 40 before, on the centre line after | Chromium 149, WebKit 26.5; Firefox 151 keeps the native select | Verified; fixed |
| Written as one list (`select, select::picker(select) { appearance: base-select }`) next to a rule with another declaration, the minifier dropped `appearance: base-select` from the picker, which then showed the system list | `dist/cirth.min.css` read on 2026-12-17; the picker's rows measured 0px | Chromium 149, WebKit 26.5 | Verified; the picker states it in its own rule |
| The dropdown's tokens are declared in the classes builds only, so a picker on them would be unstyled in the classless builds | `grep` of `dist/cirth.classless.css` | Working tree | Verified; the picker reads the popover's tokens |
| The picker's motion as configured | The transition values in the source | Not read from running animations | Reported |
| `kbd` is styled today | `src/content/_code.scss` | Source | Verified by reading |
| C's pagination draws a transparent bottom edge that turns `CanvasText` in forced colors | `target/common.css` | Target | Verified by reading |
| C's current page fill against the card: 1.22:1 light, 1.04:1 dark | Pixels of `captures/screens/layered-*-1440-screen.png`, read by the visual audit of 2026-12-06 | Chromium 149 captures | Reported (measured by the audit, not reproduced) |
| C's toast is 384px at 768px and 735px at 767px | `app.css` | Target | Reported (read by the visual audit) |
| Contrast of the current page's fill and of the keycap's edge | Not measured | None | Reported |
| Skeleton, avatar, pagination, keycap and picker on the target screen | Not built | None | Reported (2026-12-06); superseded by the rows below |
| Skeleton, avatar, pagination and keycap on an application fixture (a busy table, a card, a list, a line of text), light and dark, 1440 and 390px, forced colours emulated; the popover families light, dark and forced | `tmp/captures/2026-12-20/spec10/2-patterns-default.png`, `3-popover-families-default.png` | `dist/` of the working tree, 2026-12-20, Chromium 149 | Verified (Chromium only) |
| At `a8cb8ff8e` the key grows its line and a table row | A 20px line with a `kbd` 23px, a 32px middle row 35px; a key 23px tall with 12.25px text | Chromium 149, `dist/cirth.css` of `a8cb8ff8e` | Verified |
| A key keeps its line, its table row and a heading's line, at 14 and 16px of text; one key is square; a combination draws one cap per key | Line 20 and 24px kept; key 18.25 and 20px; row 32 and 44px kept; one key 18.8 by 18.25px | `tests/patterns.spec.js`, default and classless builds, core and editorial; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A busy region holding placeholders draws no spinner and one without keeps it; a text placeholder keeps its line and its text unseen; a block keeps the author's height; the shimmer runs without a reduced-motion preference only | `tests/patterns.spec.js` | Same, three engines | Verified |
| Forced colours paint a placeholder's text in `CanvasText` | The first build drew the invented text, readable (`2-patterns-default.png`, first capture); the placeholder now sets `forced-color-adjust: none`, a Canvas box, a GrayText edge, the text transparent, no mask | Emulated in Chromium 149; `tests/patterns.spec.js` | Verified; fixed |
| A default avatar is 24px and round, and leaves a line and a table row at their height; an `img` with a width keeps it; initials 10.8px at 14px of text, 12.3px at 16px | `tests/patterns.spec.js`, core and editorial | Three engines | Verified |
| `(1lh − size) / 2` keeps an avatar inside its line | `1lh` resolves on the avatar, whose own line height is not the line it sits in | Read, 2026-12-20 | Invalid; the margins are `− size / 2` |
| The pagination: 32px squares, 4px apart, a press in a gap opens the next link, the current page's edge at least 3:1 on a card in both schemes, an unavailable link inert; 44px with a coarse pointer; at 320px it wraps without scrolling the page | `tests/patterns.spec.js` | Three engines (the coarse case where the engine reports it) | Verified |
| The popover families on `auto`, `hint` and `manual` are opaque, edged, unblurred, their links at least 4.5:1 on the tint in both schemes; a `manual` popover without a family stays unstyled; the classless builds style none of them | `tests/patterns.spec.js` | Three engines | Verified |
| The tests fail on the `a8cb8ff8e` build | 13 of the 17 tests of `tests/patterns.spec.js` fail there; the 4 that pass are the classless and reduced-motion negatives | Chromium 149 | Verified |
| The first build of these patterns holds wherever they are used | CSS, accessibility and UX reviews of 2026-12-20, by reading and from the captures: the pagination became a column with a bar in an `aside` and lost its current corner, its muted ellipsis and its ink under the pointer; the skeleton's shimmer painted in forced colours and its descendants stayed visible and focusable; an avatar grew its line with size attributes, overlapped with a larger size and stretched in a flex row; a key in a combination shrank; the family rule matched any `popover` value | Reviews; reproduced by the new cases of `tests/patterns.spec.js` | Invalid; each fixed, the cases pass in Chromium 149, Firefox 151 and WebKit 26.5 (70 passed, 2 skipped where forced colours are not emulated) |
| Verification round of 2026-12-23 (CSS, accessibility, UX): all 2026-12-20 review fixes verified; three remaining gaps fixed (`a` removed from `.skeleton` inline selector plus `text-decoration: none`; `flex-shrink: 0` and 1px `CanvasText` forced-colors border on non-image `.avatar`) and verified | `tests/patterns.spec.js` (71 passed, 4 skipped across three engines), `tmp/captures/2026-12-23/spec10/2-patterns-default.png` (initials avatar circle in forced colours), and full `check:behavior` (4395 passed, 67 skipped, 0 failed in 15.2m) with `lint`, `build`, `check:dist`, `check:tokens`, `check:prefix`, `check:exclusion`, `check:package`, `check:consumer`, `docs:build` and `check:tooling` green | Isolated copy of the working tree, 2026-12-23 (`dist/cirth.min.css` `9808b6bc…ae36267`); Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A loading placeholder announces nothing and reads at about 1.2:1 on its surface; a family popover is not announced when it opens; seven 44px pages wrap in a 390px card under a coarse pointer; placeholders without a representative text make the columns move when the data arrives | Accessibility and UX reviews, 2026-12-20; computed or read, not measured here | Not reproduced | Reported; documentation phase: the loader announces the outcome in a status region of the application, a family popover is not an announcement, the window of pages is the application's, a placeholder holds a representative text |
| The keycap is the raised level, light in light and dark in dark, its edge at least 3:1 on the page and on a card, its text at least 4.5:1 | `tests/patterns.spec.js`, two cases (light, dark) | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Today's popover surface applies to `auto` and `hint` only, centred, and leaves `manual` to application chrome and tooling overlays | `src/components/_popover.scss` | Source | Verified by reading |
| The notice families are `.success`, `.warning` and `.error`; `.danger` names the destructive button | `src/components/_notice.scss`; the button styles | Source | Verified by reading |
| A `hint` popover anchored to its invoker through `popovertarget` in the engines that support `position-area` | Not run | None | Reported |
| `position-area` and `position-try-fallbacks`: Chrome 129 and 128, Firefox 147, Safari 26, above the floor; `popover` and `popovertarget` at the floor | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Every pattern CSS can carry and that degrades well | Maintainer, 2026-12-06 | Q4 of the framework |
| One class per responsibility for skeleton, avatar, pagination | Scope review | No native element or primitive carries them |
| Superseded on 2026-12-07 by the toast's exclusion. Was: the toast places and the notice paints; rejected then, a toast with its own look | CSS review, 2026-12-06 | One responsibility per opt-in |
| Superseded later on 2026-12-07 by the toast's exclusion. Was: toast messages in a persistent region below the top layer, with channels. Rejected: a `popover="manual"` toast; two regions in one corner | Proposed by the accessibility review, 2026-12-06; confirmed by the maintainer, 2026-12-07 | A closed popover hides its live region, one shown over a modal is inert, and two regions would overlap |
| One generic popover surface for popups, tooltips and toast-like messages, with the status families | Maintainer, 2026-12-07 | One floating style; the families reuse the names messages already use |
| A family class opts a `manual` popover into the surface. Rejected: styling every `manual` popover | Existing contract of `src/components/_popover.scss` | Tooling overlays and application chrome stay untouched |
| The spinner yields to placeholders by the native state. Rejected: an exclusion class | Accessibility review, 2026-12-06 | `aria-busy` stays the source of truth |
| Avatars 24px with a negative margin by default. Rejected: 2.25em, which grows a row; `1lh`, whose initials would be 8px | UX review and visual audit, 2026-12-06 | A default avatar must not grow a row and its initials must be legible |
| The current page carries an edge in the accent's text role | Visual audit, 2026-12-06 | The fill alone does not reach 3:1 |
| The styled picker only with a fine primary pointer | Design | A touch device's system picker is the better control there |
| The styled select implemented now, under `@supports`, the dropdown removed. Rejected: keeping `details.dropdown` as a select's stand-in | Maintainer, 2026-12-12 | The native select keeps its semantics and behavior and degrades to the system picker |
| The picker on the popover's tokens. Rejected: the dropdown's, declared in the classes builds only | Implementation, 2026-12-12 | One overlay surface in every build (the decision of 2026-12-07) |
| Empty state as a recipe | Scope review | A card and its content already express it |
| Toasts out of the core, a candidate for the web components add-on. Rejected: a `.toast` class with placement, clearance and entrance | Maintainer, 2026-12-07 | Badges and notices present information; a toast's value is a behavior CSS cannot carry, and a CSS-only toast would promise a component without its essential part |
| Hover-opened tooltips out of scope | Floor | `interestfor` is above it; a `hint` popover opened by its invoker works at the floor |
| No placement for any popover: centred unless the author sets `position-area`. Rejected: anchoring every `hint` below its invoker | Maintainer, 2026-12-17 | One generic surface; the use case, not the library, knows where a popover belongs |
| A `hint` grows from its top edge; the families take the popover's motion | Maintainer, 2026-12-17 | The entrance faces where a hint usually hangs from; one motion for one surface |
| A select in a filter form has a floor of `8rem`. Rejected: a floor as wide as a typical long option (10rem and up); the floor on every select | Maintainer, 2026-12-17 ("a floor on the low side") | It stops the stub without choosing widths that are the author's |
| The key's text stays `max(0.875em, xs)`; its height is one em, a `metrics.base(2px)` padding and the edge, taken out of the line by negative margins. Rejected: the 2026-12-20 source's `metrics.base(4px)` by `metrics.base(8px)` padding, which grew lines and rows; a fixed 0.75rem, which a key in a heading would not follow | Design, 2026-12-20 | The line never grows, and the key follows the text it sits in |
| The status families share the notice's tint through a helper, mixed in dark into the overlay level; the popover keeps its shadow | Design, 2026-12-20 | One tint for one family on every carrier; a preset that sets the overlay shadow sets it for every popover |
| A placeholder sets its own system colours in forced colours | Design, 2026-12-20 | Otherwise the invented text reads as content |
| Avatar margins `− size / 2`, initials a size of text, no container units | Design, 2026-12-20; the margins superseded the same day (below) | `1lh` and container units resolve elsewhere than the avatar's line and box |
| Avatar margins from the line of text (`base × --cirth-line-height`), top alignment, centred in flex and grid, on every avatar | Design, 2026-12-20, CSS and accessibility reviews | The default-only `− size / 2` failed with size attributes, larger avatars and flex rows |
| A placeholder hides its descendants; in forced colours it is still; its band is lighter in both schemes; `.avatar.skeleton` keeps the circle | Design, 2026-12-20, reviews | Invented content stays unseen and out of the tab order; the system's colours stay still |
| The pagination keeps its anatomy in an `aside`, a `details` and a banner header, by zero-weight exclusions in the navigation's variants | Design, 2026-12-20, CSS review | One opt-in owns the pattern wherever it sits |
| The keycap is B: the raised level, the strong ink, the control's edge and an inner bottom line. Rejected: A, today's inverted colours | Maintainer, 2026-12-20 ("light in the light theme and dark in the dark theme") | It reads as a physical key and weighs less in text and in a table of shortcuts |

## Acceptance

- [ ] Each pattern on a fixture in light, dark and forced colors (emulated in Chromium, the engine the suite emulates them in), three engines, 1440 and 390px, in a table, a menu and a card (`tests/patterns.spec.js`, new).
- [x] A busy `table`, `ul` and card with placeholders: one indicator, no generated box in the table; reduced motion makes the shimmer static; a placeholder line keeps its line when content replaces it (`tests/patterns.spec.js`, three engines).
- [ ] A default avatar and a keycap leave table and menu rows at their height. Table rows, lines and headings verified (`tests/patterns.spec.js`); the menu left the core with the dropdown, and a stacked navigation's row is not measured yet.
- [x] The select picker where supported with a fine pointer, the system picker elsewhere; `multiple` and `size` untouched; `optgroup` and disabled options (2026-12-12; a long list scrolled is not tested).
- [x] Current page fill and keycap edge measured at ≥ 3:1; pagination wraps at 320px; no pixel outside a link along a row of pages, a press in a gap opening the next page (`tests/patterns.spec.js`: the current page by its edge, the keycap's edge on the page and on a card).
- [x] Popovers: neutral `auto` and `hint`, the three families on `auto`, `hint` and `manual`, family text ≥ 4.5:1 in light and dark; an unstyled `manual` popover without a family; a `hint` centred unless the author anchors it, and growing from its top edge (`tests/popover.spec.js` for the neutral surface and the hint; the families in `tests/patterns.spec.js`).
- [ ] Component pages and the empty state recipe published; announcements tested with a screen reader before the markup is recommended in the documentation. (Component pages `avatar.md`, `pagination.md`, `skeleton.md`, `popover.md`, `code.md` and the centred empty-state recipe in `patterns/empty-states.md` published and audited in `check:a11y` and Playwright on 2026-12-23; manual verification with real screen readers remains open.)

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| `kbd` becomes a keycap: the raised level, the control's edge, as tall as the line less 2px (a line with a key no longer grows); `--cirth-code-kbd-background-color` and `--cirth-code-kbd-color` change value from the ink and the page colour to the raised level and the strong ink | Everyone, visually; themes that set those tokens | Nothing; to keep the inverted cap, set the two tokens to `var(--cirth-ink)` and `var(--cirth-background-color)` |
| The closed `select` keeps the field look and its picker is styled with a fine pointer | Everyone, visually | `appearance: auto` on a select restores the system picker |
| A busy region with placeholders loses its spinner | Pages that used both | Nothing |
| A `manual` popover with `.success`, `.warning` or `.error` takes the popover surface | Pages that put those classes on their own chrome | Rename the class in application CSS |

## Open questions

1. ~~**Implicit anchors.**~~ Closed 2026-12-17 (maintainer): Cirth anchors
   nothing; a popover stays centred unless its author sets
   `position-area`, and the browser's behaviour is left alone.
2. ~~**Motion of the anchored and tinted popovers.**~~ Closed 2026-12-17
   (maintainer): a `hint` grows from its top edge; the family surfaces,
   `manual` included, take the popover's motion. A hint an author flips
   above its invoker still grows from its top: CSS at the floor cannot
   tell which side the engine chose.
3. ~~**The width of a styled select.**~~ Closed 2026-12-17 (maintainer): a
   floor of `8rem` in a filter form; the rest of the width is the author's.
4. ~~**The keycap's colours.**~~ Closed 2026-12-20 (maintainer): B, the
   draft's keycap, "light in the light theme and dark in the dark theme",
   which the raised level gives. Rejected: A, the inverted cap of
   `a8cb8ff8e`. `tmp/captures/2026-12-20/spec10/1-kbd-options.png`.
