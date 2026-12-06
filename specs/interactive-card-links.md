# Interactive card links

| | |
| --- | --- |
| Issue | Maintainer request, 2026-11-15 |
| Status | Branch implementation over `eb8ce232c`, 2026-11-16 to 2026-11-17, committed in `075b7f0dc`, unreleased; Draft of 2026-11-15 below its history |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0; `dist/cirth.min.css` `6bf30e50…6689` |
| Breaking | Yes: appearance and block layout of existing `a.card[href]` change |
| Related / supersedes | Extends [neutral card container](neutral-card-container.md); proposed refinement of its link clause, not the passive card contract |

Give an existing `.card` on a native link complete card presentation and
interaction feedback. An article or a passive `.card` remains passive.

## Scope and API review

Outcome: **Existing primitive**. Concrete cases are documentation
destinations, catalogue items and links to resource details. The maintainer
requests the first case; the baseline fixture reproduces the selector gap.
These are uses of the same responsibility, a card that navigates.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native `a[href]` | Supplies navigation, but currently carries text-link paint and can remain inline | Preserve semantics, complete presentation |
| Existing `.card` | Already owns the surface, radius and spacing | Extend its link case |
| Application recipe | Repeats link paint, display and focus for a common composition | Keep application layout local, general card paint in core |
| New `.interactive` or `.card-link` | Duplicates intent already present in `a[href].card` | Reject |

No new class or token. Classless builds do not gain `.card`. Keep the card
class's low selector weight; do not make author overrides harder merely
because the element is interactive.

## Contract

- `a.card[href]` (`a:where(.card[href])`, (0,0,1), in `src/components/_card.scss`
  inside the component markers, class-enabled builds only) is block-level outside a
  grid and uses card surface, border, spacing, ink (`color: inherit`, as an
  article) and radius. Its text is not painted as a paragraph link.
- Hover, active, focus and visited do not underline the card's title,
  description or CTA through the anchor's decoration. Explicit semantic
  decorations inside the content, such as deleted text, remain intact.
- Hover sets the edge to the control edge
  (`--cirth-form-element-border-color`); a press lays one step of the ink
  over the surface (`oklch(from var(--cirth-ink) l c h / 5%)`: darker in
  light, lighter in dark) and, under `prefers-reduced-motion: no-preference`
  only, translates the card by `--cirth-control-press-offset`. The edge
  transitions with `--cirth-transition`; the tonal step is immediate.
  Focus is the immediate control outline. In forced colours the edge is
  `LinkText` at rest and under the pointer, and the press draws no shade
  (the engine drops the gradient). No content is clipped by the card.
- Every rule that styles a link in a context leaves a card link alone: the
  base link and visited rules, `:has(card)`, nav, navbar, stacked nav and its
  focus offset, notice, a line of actions and a card footer, through one
  zero-weight exclusion (`$link-exclusions`, `$not-card-link`).
- In print, a card link keeps its address after it, as a destination; a
  link drawn as a button does not.
- The browser owns navigation, Enter activation, URL, context menu and
  opening another tab. Cirth adds no listener, role, tabindex or Space action.
- Only the native link case gets link feedback. A passive card is not made
  interactive because it contains one link or has a pointer cursor.
- A card link contains no other interactive descendants. A multi-action card
  instead contains separately named links/buttons; its container is passive.
- Uniform heights, a catalogue grid and a Learn more label are composition
  responsibilities, not global card defaults or generated CSS strings.
- Preserve table-card and mixed-content card behavior, scoped builds,
  exclusion boundaries and existing author overrides.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Baseline card link is inline outside grid and underlined on hover | Probe on `dist/cirth.min.css`, SHA-256 `6bf30e50…6689`; full hash and results in audit | Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Catalogue and resource navigation need this treatment | Maintainer request and source-level pattern assessment | No implementation verification of those proposed cases | Reported |
| Proposed states preserve contrast, focus and parity | Not implemented when written; see below | Acceptance below | Reported, superseded by the rows below |

Implementation results, 2026-11-16 to 2026-11-17, Playwright 1.61.1 with Chromium
149.0.7827.55, Firefox 151.0 and WebKit 26.5, over the working tree's
`dist/cirth.min.css` SHA-256
`f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38`.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Block card with the card's surface, edge, padding, radius and ink, in a block and in a grid | Computed values equal an article's; `display: block` in a plain `div` | `tests/card-link.spec.js`, default and scoped builds, three engines | Verified |
| Hover and press answer on edge and surface, never underline or accent | Edge changes, text decoration `none`, title and text keep the card's ink; press translates only with no-preference; `del` keeps its line-through | Same file | Verified |
| Kept apart from link rules in contexts | Same box, edge, no decoration, under 44px minimum, zero block margin in nav, navbar, stacked nav, `.actions`, `.notice`, card footer | Same file | Verified |
| Focus, passivity and one link | Outline at once (no outline transition); passive card and `a.card` without `href` unchanged on hover; one link named by its content; Enter navigates | Same file | Verified |
| Visited | The built visited rule excludes `a[href].card` (`:visited` cannot be read from a page) | Same file, reading `dist/cirth.css` | Verified |
| Print keeps the address | `::after` content holds the URL (Firefox reports `attr(href)`) | Same file | Verified |
| Classless builds have no card link | `a.card` keeps a text link's padding and display | Same file | Verified |
| No selector naming the role changes weight beside the deliberate one | Weights of every selector naming `[role="button"]`, before and now, four builds (the stacked nav's `$not-card-link` and the open popover's split are separate, zero-weight and deliberate changes) | The same comparison script, temporary copy | Verified |
| Docs overview names | Chromium's accessibility tree names each of the six links by title, sentence and "Learn more", words apart | CDP, Chromium 149.0.7827.55, `/docs/` built from this tree (`cirth-docs.css` `5e79202cb5108139f2d6fd2cc6c0d479382a45f784ebdec72c94aa030464f130`) | Verified |
| Forced colours: `LinkText` on the edge at rest (first implementation) holds under the pointer | The hover edge, (0,1,1), outweighed the nested forced-colours rule, (0,0,1): Firefox drew the hovered edge black (`CanvasText`) instead of the link colour; Chromium kept it | Emulation, Firefox 151.0 and Chromium 149.0.7827.55; CSS review L3 | Invalid |
| Forced colours: `LinkText` at rest and under the pointer; no press shade | Edge equals a link's colour before and during hover; `background-image` computes to `none` while pressed and the pixels do not change | `tests/card-link.spec.js` for the edge (Chromium, Firefox; WebKit does not emulate forced colours); a press probe, not kept, for the shade, same engines | Verified for emulation |
| The press is a perceptible tonal step in both schemes | Painted surface at rest and pressed, OKLab lightness: light −0.030 to −0.036, dark +0.034 to +0.048, in the default, Material, Metro and Plain | Pixel probe, Chromium 149.0.7827.55 | Verified |
| Rendered states in presets, schemes and forced colours | Captures and frame sequences in three engines (hover, press, release, Tab); Firefox hover not captured by the tool | Temporary evidence for the UX and a11y reviews (not kept in the repository) | Verified for the captured cases; Windows contrast themes not checked |

## Decisions

Use native href plus the existing primitive. Reject fake card buttons and a
second opt-in. Keep one link per whole-card target; do not create nested
anchors for CTA text. Edge on hover only (a surface step was below
perception in light and read as a hole in dark); the press is a tonal step
of the ink plus a 1px settle with no-preference, so reduced motion keeps a
tonal cue. The tonal step is a `background-image` over the card's surface:
an author's unlayered rule wins over `@layer cirth` either way, and an
author's `background-color` stays visible under the 5% veil (UX review L2,
n. 4; confirmed in L3). In forced colours the rule names the hover state
too, because the hover edge outweighs a rule on the card alone (CSS review
L3). In print a card link keeps its address. No
mandatory elevation jump or whole-card scaling.

## Acceptance

- [x] Standalone link and grid item both have correct layout and paint.
- [x] Presets, schemes, forced colours (emulated), RTL, long labels and zoom
      retain a visible target, clear focus and readable content; Windows
      contrast themes remain a manual check.
- [x] No nested interaction or unexpected landmark is taught in the docs.
- [x] Passive, table and multi-action cards retain their contracts.
- [x] Lint, build, check:dist, targeted behavior and demo-boundary checks pass.
- [x] Card docs and the docs overview use the implemented primitive.

## Migration

Remove redundant local card-link paint after the new default is verified
(done for the docs overview). Keep application grid and height rules.
Existing `a.card[href]` becomes a block card; authors relying on inline card
fragments must change markup or set `display: inline` in their own CSS.
Existing inner links remain valid in passive cards. No global conversion of
articles to links.

## Open questions

None for the contract. Real Windows contrast themes and screen readers are
manual checks outstanding.
