# Navigation and links

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 9; visual target variant C |
| Status | Implemented in the working tree, 2026-12-16 (phase 3, uncommitted, on top of spec 5, the dropdown removal and the styled select); amended where marked: the arrow is not mirrored right to left (2026-12-16); the current item of a stacked navigation has no raised surface, its entries rest at the regular weight, and `aria-selected` no longer marks a link current (maintainer, 2026-12-17). Draft of 2026-12-06 below |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: the current navigation item changes presentation; `aria-selected="true"` on a navigation link no longer draws it as current; links that open a new tab gain an arrow; one icon token (`--cirth-icon-external`) is added |
| Related / supersedes | Revises [nav-link target size](nav-link-target-size.md) (sizes now in [density and metrics](density-and-metrics.md)) and [stacked nav disclosure](stacked-nav-disclosure.md); keeps [localizable breadcrumbs](localizable-breadcrumbs.md) unchanged |

The current page in a navigation is marked by several signals at once, so
it reads at a glance and survives forced colors; vertical navigation gains
a guide rail for nested levels; a link that opens a new tab shows an arrow
that never wraps alone. Tabs are not part of Cirth: a bar of links is the
horizontal navigation, and tabs that switch content in the page need a
behavior of their own.
If you already draw your own new-tab icon, you will see two until you
remove yours.

## Scope and API review

Outcome: **Native default** for the current item, the guide rail and the
new-tab arrow; **out of the core** for tabs.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| A tinted fill alone for the current item | Reads weakly and disappears in forced colors | Rejected |
| Several signals on `aria-current`: a raised surface, a heavier label, the accent on the icon, an edge bar drawn as a border | Variant C; the bar is a border, so forced colors keep it | Chosen, then amended (maintainer, 2026-12-17): the raised surface's depth clashed with the flat list around it |
| The label and its icon in the accent, a heavier weight and the edge bar, on the list's own surface | The bar keeps forced colors; colour, weight and the bar are three signals without a surface of their own | **Chosen** (2026-12-17) |
| Tabs as an ARIA tablist | Tabs switch content in the page: panels, selection state and keys need a script; Cirth ships none | **Out of the core**, a candidate for the web components add-on (maintainer, 2026-12-07) |
| Tabs as a presentation of a horizontal navigation (`nav.tabs`, links, `aria-current`) | A bar of links to other pages is navigation, not tabs, and the horizontal navigation already marks the current page with a bar on its bottom edge; the class would add a scrolling row, a folder look and a glider, and its name would promise a panel switch it does not do | Rejected (maintainer, 2026-12-07; it was chosen in the first drafts) |
| New-tab arrow by default on `a[target="_blank"]` | The arrow tells sighted readers a new tab opens; a word joiner keeps it with the last word | **Chosen**, outside buttons and whole-card links (`a.card`) |
| Breadcrumb label matched without case | The contract keeps the exact match; `.breadcrumb` is the localizable path | Unchanged |
| Other markers (dots, steps, rings, minimaps) | Contextual | Recipes |

API cost: one icon token (`--cirth-icon-external`).

## Contract

### Current item

On `aria-current` (not `"false"`) in a stacked navigation: the label and
its icon in the accent's text role, at semibold, and a bar, on the list's
own surface (amended 2026-12-17: the draft's raised surface with the rim
and level 1 is withdrawn). Entries at rest keep the regular weight of
the text. `aria-selected` does not mark a link current (amended
2026-12-17): a link does not support it, and the navigation reads
`aria-current` alone. The bar is the item's `::after` (its `::before` holds the gap
above it, below), 3px wide, 6px shorter than the item
at each end, with rounded ends on its outer side, set in the gutter before
the item's inline-start edge (12px in the shell recipe; on the item's edge
when there is no gutter). It is drawn as a border, so forced colors keep
it; there it remains with the weight (amended 2026-12-16: the draft called
it the only signal, but forced colors keep the weight). In a horizontal navigation the bar sits on
the bottom edge. Only the current item has a bar in forced colors (with D3
fixed).

### Gaps between items

The items of a stacked navigation stay 2px apart, as in variant C, so the
fills of two adjacent items (hover and current) never touch. Each gap
belongs to the item after it: every item but the first extends its hit
area over the gap above it with a transparent `::before`
([density and metrics](density-and-metrics.md), no dead space inside one
control). Moving down the list the hover never flickers, and a press in a
gap opens the item below (D18: variant C leaves 10px of its sidebar to no
link).

### Guide rail

A nested list in a stacked navigation draws a 1px rail at its inline
start, in the separator color; the current item's bar overlays the rail.

### New-tab arrow

`a[target="_blank"]::after` adds a word joiner (`content: "\2060" / ""`)
painted with an arrow mask over its padding, so the arrow never wraps alone
and adds nothing to the accessible name. In forced colors the arrow takes
`LinkText`, since a mask painted with a background color would vanish.
Amended 2026-12-16: it is **not mirrored** right to left. The arrow must
be an inline box to stay with the last word (an atomic inline would make a
break opportunity of its own), and a transform does not apply to an inline
box; a mirrored copy would need a second token for one direction. A link that contains an `img`, `svg` or
`picture` shows no arrow, which would sit beside a picture rather than a
word. The documentation tells authors to say "opens in a new tab" in the
link text or in hidden text, because the arrow is silent.

### As implemented (2026-12-16)

- The current entry's bar sits on the item's inline-start edge, inside
  the item, since the library knows no gutter; the shell recipe or an
  application may move it into its own gutter, as variant C does at
  `-0.75rem`. A nested list's rail is indented by the link's inline
  padding, under its parent's label, and a nested current bar lies over it.
- Entries have no edge of their own any more: the inline-start border and
  its forced-colors repaint (D3) are gone; the bar is the only one, and in
  forced colors the bar and the weight are what remains. There a nested
  list's rail takes `GrayText`, so the bar is the one full-contrast line.
- An entry is a text link: a link drawn as a button or around a card
  keeps its own presentation in a stacked navigation, as in every other
  nav (`$link-exclusions`). Before, such a link took the entries'
  `display: block` and a transparent start edge.
- The bar and a new tab's arrow share the `::after`: the bar resets the
  arrow's mask, padding and fill, so a current entry that opens a new tab
  shows its bar and no arrow. A busy entry's spinner, a `::before`, is
  left out of the gap's hit area and stays in the line.
- A hovered entry takes a 6% wash of the ink over its surface, the
  current one included; the label is never underlined in a stacked
  navigation. Hovered, focused or pressed, an entry keeps its ink, as in
  variant C; the link's accent is for links in running text and the
  current entry. The current entry keeps the entries' radius for its
  wash, which a navbar's current entry drops.
- Amended 2026-12-17: the current entry has no raised surface, rim or
  shadow; its label and icon take `--cirth-primary-text`, at semibold, with
  the bar. Entries at rest keep the regular weight (medium was tried the
  same day and withdrawn). The selectors of every navigation
  (bar, stacked, breadcrumb) read `aria-current` only; `aria-selected`
  marks nothing.
- The shell recipe moves the bar into its 12px gutter, on the sidebar's
  edge, gives the current entry's ring the other entries' inset there, and
  lines the brand's text up with the items' text. In its narrow row the
  same `::after` becomes a bar on the item's bottom edge; the row stands
  8px clear of the top bar's edge, closes with an edge of its own, and
  its items are 4px apart, each gap belonging to the item after it.
- The arrow is drawn on a 12 by 12 area with a 1.5 stroke, about 0.56em
  tall in its 0.75em box. The gap before it is a 0.125em margin and the
  mask is centred, so the gap stays on the word's side right to left. It
  is not drawn on a link around a card. On paper the printed address
  replaces it, since both use the `::after`.
- A focused current entry draws its ring inside its bar, 2px apart (R1).
- A navbar's current entry gains an underline in forced colors only, where
  every link takes one system colour and the weight would be its only mark
  (R2).
- The documentation drops its own " ↗" marks; its sidebar takes the
  library's current entry, and its page outline keeps its moving marker,
  with the library's bar as the fallback without a script.

### Not promised

Tabs in any form. In a `.truncate` link the arrow is clipped with the
text. A mirrored arrow right to left. An arrow on a current entry of a
stacked navigation, or on a link that holds an image or an `svg`. A
nested list aligned under a parent's icon: the library does not know the
icon's size, and the Navigation page gives the line of application CSS.
A hover cue in forced colors, where the wash is replaced; the pointer and
the focus ring remain. The visited colour on the arrow in forced colors:
it takes `LinkText`.

## Evidence ledger

Target captures of 2026-12-05: `dist/cirth.css` built from the `src/` of
`2b04d6433` (identical at `dd2799b1f`) plus the target CSS.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The current item of variant C: raised surface with rim and level 1, semibold, accent icon, a 3px bar 12px outside the item, inset 6px at each end, rounded on its outer side | Captures and `target/common.css`, `target/layered.css` | Chromium 149 | Verified (Chromium only) |
| A 3px border on the item itself would curve into the item's rounded corners | The first draft's wording, read against C | UX review, 2026-12-06 | Invalid; the bar is a pseudo-element |
| Only the current item has a bar in forced colors once the transparent borders are removed | `captures/forced/layered-forced-1440.png` | Chromium 149, emulated | Verified (Chromium only, emulated) |
| The stacked navigation already draws an inline-start bar on the current item | `border-inline-start-color: var(--cirth-primary-text)` | `src/components/_nav.scss` | Verified by reading |
| `aria-label="Breadcrumb"` is not a breadcrumb by contract | [Localizable breadcrumbs](localizable-breadcrumbs.md): exact, case-sensitive | Source and spec | Verified by reading |
| `mask-image` at the floor | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |
| The word joiner keeps the arrow with the last word and stays out of the accessible name | First recorded unrun. 2026-12-16: in a 12ch paragraph the arrow shares the last word's line, also after a trailing space in the link; the accessible name is the link's words (`ariaSnapshot`); without a trailing space the arrow stays even without the joiner, which guards the trailing-space case | `tests/nav-current.spec.js`, `wj.cjs` and `wj2.cjs` in the scratchpad; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A pseudo-element's arrow is the link's last client rect | In Chromium `getClientRects()` returns the arrow as a fragment of its own even on the word's line; Firefox and WebKit return one fragment for the word and the arrow | Same scripts; Chromium 149, Firefox 151, WebKit 26.5 | Verified; the test compares the tops of the last word and the last fragment |
| The arrow in forced colors and right to left | Forced colors: `forced-color-adjust: none` and `LinkText`, emulated. Right to left: not mirrored (amendment) | `tests/nav-current.spec.js`; Chromium 149, emulated | Verified for forced colors |
| The implementation: raised current entry with rim and level 1, strong ink, semibold, accent icon, 3px bar 6px inside each end; no edge on other entries; 2px gaps whose hit area is the next item's; a 1px rail in the separator colour under nested lists with the nested bar over it; the focused current entry's ring inside its bar; in forced colors one bar and a navbar underline; the arrow, not on `a.button`, a picture or a same-tab link | `tests/nav-current.spec.js`, new: 32 pass on the working tree, 32 fail on the build before the spec, 10 skipped (forced colors emulated in Chromium only; WebKit does not move Tab to links) | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The first implementation underlined a hovered entry and turned it to the accent, and drew the current entry with square corners | The link's states weigh (0,2,0) and the navbar's current entry sets a zero radius at (0,2,2); the stacked rules weighed (0,0,4). Captures of the shell against C, 2026-12-16 | `dist/cirth.min.css` `dca27fc3…a40853`; Chromium 149, Firefox 151, WebKit 26.5 | Verified; fixed (as implemented) |
| After the fix: a hovered or focused entry keeps its ink and has no underline, a hovered current entry keeps its strong ink, and the current entry has the entries' radius | `tests/nav-current.spec.js`: 38 pass on `dist/cirth.min.css` `0d3eea41…cd59ec`; the new checks fail on the build before the fix (underline, a 0px radius) in both builds | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The shell recipe matches C's sidebar: the bar on the sidebar's edge, the brand's text on the items' text, a bottom bar and no second one in the narrow row, one bar in forced colors | `tests/layout-recipes.spec.js`: 51 pass with the recipe of 2026-12-16; the new checks fail with the previous recipe (bar 12px from the edge, no bottom bar); captures `tmp/captures/2026-12-16/spec9/1-shell-sidebar-vs-target.png` and `2-shell-narrow-row.png` against `captures/screens/layered-*-1440-screen.png` | Chromium 149, Firefox 151, WebKit 26.5 | Verified (captures in Chromium only) |
| The documented example with hidden text keeps the arrow on the last word and reads "deployment guide (opens in a new tab)" | A 14ch paragraph, `ariaSnapshot`, `dist/cirth.css` at `0d3eea41…cd59ec` | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Review round (CSS, accessibility, UX, editorial), 2026-12-16: printing a new-tab link masked its address; a current entry that opens a new tab lost its bar; a link drawn as a button in a stacked nav lost its fill on hover; a link around a card took an arrow alone under it; right to left the arrow sat 4px closer to the word; a busy entry's spinner moved into the gap; the nested rail and the bar shared one colour in forced colors; the docs' current label stayed muted; the narrow row's current item touched the top bar's edge | Each reproduced by a check in `tests/nav-current.spec.js` or `tests/layout-recipes.spec.js` (26 new checks fail on `dca27fc3…a40853`; at 32px the arrow's gap was 7.8px left to right and 3.8px right to left), and the docs' colour by a computed style on `/layout/shell/` | Chromium 149, Firefox 151, WebKit 26.5 | Verified; fixed (as implemented) |
| After the fixes: the navigation and link suites (16 files) pass on the working tree | 922 passed, 29 skipped (forced colors emulated in Chromium only; WebKit does not move Tab to links) | `dist/cirth.min.css` built 2026-12-17; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The full behavior suite on the first implementation | 4259 passed, 60 failed, 62 skipped on `dca27fc3…a40853` at a load average of 28 to 67: 49 failures in 16 tests that read the pre-spec contract (the D3 edge, rows that tile, the docs' wash, the ring at −2px on the current entry), updated to this contract; 3 of the token reference (the new token was missing from the Tokens page); 8 timeouts in `accessibility-resilience` and `shell-overlays`, rerun alone | `tests/` on the first implementation; Chromium 149, Firefox 151, WebKit 26.5 | Verified (classification) |
| The documented indent under a 16px icon and an 8px gap puts the rail under the parent's label | Nested labels 9px past the parent's label (1px rail and 8px padding, as without icons), left to right and right to left | A scratch fixture on `dist/cirth.css` of 2026-12-17; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Amendment of 2026-12-17: the current entry has no background or shadow, its label and icon are the accent, semibold, with the 3px bar; entries at rest are 400; `aria-selected="true"` leaves a link of a stacked navigation and of a bar exactly as a plain one | `tests/nav-current.spec.js` (rewritten check and a new one) and `tests/docs-stack.spec.js` on `dist/cirth.css` of 2026-12-17 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Variant C's sidebar leaves 10 of its 202px to no link (2px gaps); today's stacked navigation tiles its links with none | Pixel scan with `elementFromPoint`, 2026-12-07, `dist/cirth.css` `f32d8009` and the target | Chromium 149, Firefox 151, WebKit 26.5 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Several signals for the current item | Maintainer's rules, 2026-12-04 | Recognizable, and the bar survives forced colors |
| No raised surface on the current item: the accent label and icon, semibold, and the bar. Rejected after a look: a light accent wash behind it | Maintainer, 2026-12-17 | The depth clashed with the flat list; the wash is the hover's, so a current fill would read as a held hover |
| Entries at rest keep the regular weight. Rejected after a look: medium, variant C's weight | Maintainer, 2026-12-17 (medium was adopted on the recommendation after the review, then withdrawn the same day) | Regular against the current entry's semibold is a clearer step |
| `aria-selected` no longer marks a navigation link current | Maintainer, 2026-12-17 | Not a state of the link role, not announced there; one source of truth, `aria-current` |
| The gaps of a stacked navigation belong to the item after them; the bar moves to `::after` | Maintainer, 2026-12-07 | No flicker and no dead press; one pseudo-element each for the gap and the bar |
| No tabs in the core, with or without links. Rejected: `nav.tabs` as a presentation of navigation | Maintainer, 2026-12-07 | Tabs fold content in the page and need their own behavior; a bar of links is already the horizontal navigation |
| The arrow by default | Design | One default for a frequent need; buttons and whole-card links excluded |
| Hovered, focused or pressed, an entry keeps its ink and takes no underline | Variant C; contract ("never underlined") | The wash and the ring are the signals; the accent is for links in running text |
| Links drawn as buttons or around cards are not entries | Review, 2026-12-16 | As in every nav; the hover and current rules would otherwise strip a button's fill |
| In forced colors a nested rail takes `GrayText`. Rejected: leaving it in the system text colour | Accessibility and UX reviews, 2026-12-16 | A 1px rail and a 3px bar in one colour read as two lines of the same weight |
| The indent under an icon is application CSS, documented. Rejected: a library rule keyed on `svg:first-child` | UX review, 2026-12-16; API review | Cirth defines no icon size or gap; one documented line covers the pattern |
| No forced-colors hover cue and no visited colour on the arrow | Accessibility review, 2026-12-16 (advisory) | Neither is a WCAG requirement; the pointer, the focus ring and the link's own text carry them |

## Acceptance

- [x] Current item signals in three engines, and in forced colors emulated in Chromium (`tests/nav-current.spec.js`, new); the dark scheme reads the same tokens.
- [x] Guide rail with nested levels.
- [x] A press in the gap between two items opens the item below, in three engines, with the current item's bar drawn (`::after`).
- [x] Arrow never alone on a line; accessible name unchanged (`ariaSnapshot`, three engines).
- [x] Navigation and Link pages updated (2026-12-16): the stacked navigation's signals, gaps, hover and rail, the navbar's forced-colors underline, the arrow and the words that must go with it; the Navigation page names a bar of links as the horizontal navigation and says Cirth has no tabs.
- [x] The documentation says which components Cirth leaves out and why, tabs among them, with what to use instead and the planned add-on library (Why Cirth, "Components Cirth does not ship"; maintainer, 2026-12-17, in place of a pointer to the add-on).
- [ ] Upgrading (phase 4).

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Current item presentation | Everyone, visually | Nothing |
| Arrow on `target="_blank"` links | Authors who draw their own icon | Remove the own icon. `--cirth-icon-external: none` is not an opt-out: the arrow is a masked fill, and without a mask it paints a solid block |
| A link drawn as a button in a stacked navigation | Pages with `a.button` or `a[role="button"]` in an `aside nav` | Nothing, unless the layout relied on the entries' `display: block`: the link is a button's box, as in any nav |
| `aria-selected="true"` on a navigation link | Pages that marked the current link with it | Use `aria-current="page"` (or `"step"`, `"location"`, `"true"`); remove `aria-selected` from links |
