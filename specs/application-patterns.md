# Application patterns

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 10; maintainer decision of 2026-12-06 |
| Status | Draft, 2026-12-06. The styled select is implemented in the working tree, 2026-12-12: the maintainer brought it forward when the dropdown left the core ([dropdown removal](dropdown-removal.md)); the rest is still a Draft |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes, visually: `kbd` and the `select` picker change presentation, the busy spinner yields to placeholders, and a `hint` popover sits by its invoker where the engine anchors it. Additive: three classes (classes builds) and the status families on popovers |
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
  of the motion spec. Its padding (8px by 12px) and width cap
  (`--cirth-popover-max-width`) fit one line of hint as well as a short
  panel. `popover="manual"` stays unstyled by default, as today: it belongs
  to application chrome and to tooling overlays that a library must not
  redecorate.
- **Families.** `.success`, `.warning` and `.error` on a popover of any
  kind, `manual` included, give it the family's surface, edge and text
  roles, as on a notice: an opaque tint mixed into the overlay level, the
  family's edge, the family's text (≥ 4.5:1), no rim and no translucency
  (a tinted surface takes neither). On a `manual` popover the class is the
  author's opt-in to the surface, so a toast-like message is
  `<div popover="manual" class="success">`.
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
  not move when the content replaces it.
- **Shimmer.** A lighter band crosses the placeholder every 1.5s, inside
  `prefers-reduced-motion: no-preference`; under `reduce` the placeholder
  is static.
- **With the spinner.** A busy region that contains a skeleton
  (`[aria-busy="true"]:has(.skeleton)`) draws no spinner, so a table, a
  list or a card being loaded shows one indicator and no generated box. A
  busy region without placeholders keeps its spinner, as today.
- **Forced colors.** Backgrounds are replaced, so each placeholder keeps a
  1px `GrayText` outline.

### `.avatar`

An `img` or a `span` of initials, round, `object-fit: cover`, 24px square
by default with a negative block margin of `(1lh − 24px) / 2`, so it never
grows a table row or a menu row. Larger avatars take the element's own
size: `width` and `height` attributes on an `img`, an inline size on a
`span`. Initials are 45% of the avatar's width (container units, at least
10.8px by default), semibold, on the skeleton's fill: at 20px and 40%
they would be 8px. Inline
next to text it aligns to the capitals.

An `img` needs `alt`: the person's name, or empty when the name is written
beside it. Initials are `aria-hidden="true"` when the name is beside them;
alone, the `span` takes `role="img"` and `aria-label` with the name (a
generic `span` cannot carry a name).

### `.pagination`

A `nav` whose list holds page links. Each page is a link (`?page=2`), so
changing page is the browser's navigation; a table paged by a script keeps
the same look, and the paging is the application's.

- squares 32px tall (44px with a coarse pointer), at least as wide as
  tall, 4px apart; at narrow widths they wrap, 4px between lines;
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

### `kbd`

A keycap, as tall as the line less 2px (18px at 14px) so the line never
grows, at least as wide as tall so one character is square, 0.375em of
side padding, 0.75rem medium text, a radius two thirds of the control
radius (4px). The raised level, the control edge, and a 1px darker bottom
edge drawn inside the box, so it adds no height. Nested `kbd` (a
combination) keeps one cap per key.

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
  20rem or the space available in height, with scrolling;
- rows of 32px (44px with a coarse pointer anywhere) with the radius nested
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
| Skeleton, avatar, pagination, keycap and picker on the target screen | Not built | None | Reported |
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

## Acceptance

- [ ] Each pattern on a fixture in light, dark and forced colors (emulated in Chromium, the engine the suite emulates them in), three engines, 1440 and 390px, in a table, a menu and a card (`tests/patterns.spec.js`, new).
- [ ] A busy `table`, `ul` and card with placeholders: one indicator, no generated box in the table; reduced motion makes the shimmer static; a placeholder line keeps its line when content replaces it.
- [ ] A default avatar and a keycap leave table and menu rows at their height.
- [x] The select picker where supported with a fine pointer, the system picker elsewhere; `multiple` and `size` untouched; `optgroup` and disabled options (2026-12-12; a long list scrolled is not tested).
- [ ] Current page fill and keycap edge measured at ≥ 3:1; pagination wraps at 320px; no pixel outside a link along a row of pages, a press in a gap opening the next page.
- [ ] Popovers: neutral `auto` and `hint`, the three families on `auto`, `hint` and `manual`, family text ≥ 4.5:1 in light and dark; an unstyled `manual` popover without a family; a `hint` centred unless the author anchors it, and growing from its top edge (`tests/popover.spec.js`, updated).
- [ ] Component pages and the empty state recipe published; announcements tested with a screen reader before the markup is recommended in the documentation.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| `kbd` becomes a keycap | Everyone, visually | Nothing; the `--cirth-code-kbd-*` tokens still tune it |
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
