# Navigation and links

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 9; visual target variant C |
| Status | Draft, 2026-12-06 |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: the current navigation item changes presentation; links that open a new tab gain an arrow; one icon token (`--cirth-icon-external`) is added |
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
| Several signals on `aria-current`: a raised surface, a heavier label, the accent on the icon, an edge bar drawn as a border | Variant C; the bar is a border, so forced colors keep it | **Chosen** |
| Tabs as an ARIA tablist | Tabs switch content in the page: panels, selection state and keys need a script; Cirth ships none | **Out of the core**, a candidate for the web components add-on (maintainer, 2026-12-07) |
| Tabs as a presentation of a horizontal navigation (`nav.tabs`, links, `aria-current`) | A bar of links to other pages is navigation, not tabs, and the horizontal navigation already marks the current page with a bar on its bottom edge; the class would add a scrolling row, a folder look and a glider, and its name would promise a panel switch it does not do | Rejected (maintainer, 2026-12-07; it was chosen in the first drafts) |
| New-tab arrow by default on `a[target="_blank"]` | The arrow tells sighted readers a new tab opens; a word joiner keeps it with the last word | **Chosen**, outside buttons and whole-card links (`a.card`) |
| Breadcrumb label matched without case | The contract keeps the exact match; `.breadcrumb` is the localizable path | Unchanged |
| Other markers (dots, steps, rings, minimaps) | Contextual | Recipes |

API cost: one icon token (`--cirth-icon-external`).

## Contract

### Current item

On `aria-current` (not `"false"`) in a stacked navigation: the raised
surface with the rim and level 1 ([depth and light](depth-and-light.md)),
the label in strong ink at semibold, the icon in the accent's text role,
and a bar. The bar is the item's `::after` (its `::before` holds the gap
above it, below), 3px wide, 6px shorter than the item
at each end, with rounded ends on its outer side, set in the gutter before
the item's inline-start edge (12px in the shell recipe; on the item's edge
when there is no gutter). It is drawn as a border, so forced colors keep
it, where it is the only signal. In a horizontal navigation the bar sits on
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
`LinkText`, since a mask painted with a background color would vanish; in
right to left it is mirrored. A link that contains an `img`, `svg` or
`picture` shows no arrow, which would sit beside a picture rather than a
word. The documentation tells authors to say "opens in a new tab" in the
link text or in hidden text, because the arrow is silent.

### Not promised

Tabs in any form. In a `.truncate` link the arrow is clipped with the
text.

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
| The word joiner keeps the arrow with the last word and stays out of the accessible name | Not run | None | Reported |
| The arrow in forced colors and right to left | Not built | None | Reported |
| Variant C's sidebar leaves 10 of its 202px to no link (2px gaps); today's stacked navigation tiles its links with none | Pixel scan with `elementFromPoint`, 2026-12-07, `dist/cirth.css` `f32d8009` and the target | Chromium 149, Firefox 151, WebKit 26.5 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Several signals for the current item | Maintainer's rules, 2026-12-04 | Recognizable, and the bar survives forced colors |
| The gaps of a stacked navigation belong to the item after them; the bar moves to `::after` | Maintainer, 2026-12-07 | No flicker and no dead press; one pseudo-element each for the gap and the bar |
| No tabs in the core, with or without links. Rejected: `nav.tabs` as a presentation of navigation | Maintainer, 2026-12-07 | Tabs fold content in the page and need their own behavior; a bar of links is already the horizontal navigation |
| The arrow by default | Design | One default for a frequent need; buttons and whole-card links excluded |

## Acceptance

- [ ] Current item signals in light and dark in three engines, and in forced colors emulated in Chromium (`tests/nav-current.spec.js`, new).
- [ ] Guide rail with nested levels.
- [ ] No pixel outside an item along a stacked navigation, in three engines, with the current item's bar still drawn (`::after`) and a press in each gap opening the item below.
- [ ] Arrow never alone on a line at any width; accessible name unchanged (accessibility tree read in Chromium).
- [ ] Navigation and Link pages and Upgrading updated; the Navigation page shows a bar of links as the horizontal navigation and points to the add-on for tabs.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Current item presentation | Everyone, visually | Nothing |
| Arrow on `target="_blank"` links | Authors who draw their own icon | Remove the own icon. `--cirth-icon-external: none` is not an opt-out: the arrow is a masked fill, and without a mask it paints a solid block |
