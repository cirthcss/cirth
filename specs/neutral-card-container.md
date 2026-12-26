# A card that is not an article

| | |
| --- | --- |
| Issue | No issue yet; audit of 2026-11-09, N9, and the semantic-first markup principle of 2026-11-09 (choose elements by meaning; use neutral `div`/`span` when HTML has no specific element) |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page` plus local changes; package 0.17.0; `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` |
| Breaking | Yes, narrowly: a new short class, `.card`, in the class builds |

## Next direction, 2026-11-14

[Native defaults and API reduction](native-defaults-and-api-reduction.md)
selects the next contract. Keep semantic `.card` parity and use it as the
canonical table container. A classless example must not use article merely for
decoration; keep its existing native boundary or clearly identify application
panel CSS.

The implemented rules and acceptance below describe the existing candidate,
not approval of the next API. Historical Verified/Reported/Invalid evidence
retains its original scope; this edit changes no stylesheet.

Current scope, 2026-11-13: The geometry here describes the branch implementation.
[Table presentation](table-presentation.md), implemented in the working
tree over `b75dec5cc` (uncommitted), adds a table-only body exception to
card padding, equally for article and class-based cards, at the card
selector's weight.
Mixed-content cards and this selector-specificity contract remain unchanged.

Cirth draws a card on `article` and nothing else, and a dialog's panel on
`dialog > article`. So an author who wanted the frame had to call a
settings form, a sign-in panel or a confirmation dialog an article,
whether or not it was a self-contained composition. This adds `.card`, a
presentation class that gives any element the card treatment, in the
class builds. `article` keeps it everywhere.

## Contract

In the default and scoped builds:

- `.card` on any element draws exactly what `article` draws: padding,
  edge, radius, raised fill, contact shadow, the `--cirth-surface`
  rebinding, the header and footer bands, the media header, and the
  24px inline and block spacing the theme gives an article.
- It weighs what `article` weighs. Every card selector is written
  `:is(article, :where(.card))`, (0,0,1), so `section.card` and
  `article` lose and win against the same rules. Inside a relational
  selector `.card` is always `:where(.card)`, so no rule that mentions it
  gains weight: the card link, the navbar exclusion, the grid and the flow.
- Everywhere the library treats an article as a card, it treats `.card`
  the same way:
  - **Dialog panel**: `dialog > :is(article, :where(.card))`, (0,0,2), the
    weight `dialog > article` has, for the open and closed states, the
    entry transition, the overlay level, the close control in RTL and the
    print pass.
  - **Grid**: a `.card` with a direct footer in a `.grid` takes the row's
    height with its footer on the bottom edge, as an article does.
  - **Card link**: a link wrapping a `.card` keeps the card's ink.
  - **Navbar**: a nav in a header inside a `.card` is not a navbar.
  - **Flow**: `.card` is a block of the flow; two adjacent cards are a
    group apart, as two articles are. A `section.card` after other content
    still takes the section step a section takes: the element decides the
    flow, the class the look.
- The band rules select `> header` and `> footer`, as for an article.
  Header and footer map to banner and contentinfo landmarks unless they
  are inside sectioning content or main, so a card with bands is a
  `section.card` (or an article); a `div.card` is a card without bands.
  This is documented, not enforced by CSS.
- Nothing in the classless builds: there, `article` remains the only card
  and the only dialog panel. A classless author who needs a frame around
  something that is not an article has no CSS-only alternative; this is a
  declared limit, not an oversight.
- No custom property, no new token, no change to `article`.

It does not promise:

- that `.card` makes anything self-contained, a region, or a landmark. A
  section without a name is a generic container to assistive technology;
  with a name it is a region, which a card rarely needs to be;
- a card on a `dialog` element itself, on `details`, or on table parts;
- a neutral `dialog > div` panel. It was proposed and rejected (below).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The card and the dialog panel are bound to `article` | `article` in `src/components/_card.scss`, `dialog > article` in `_modal.scss`, `utilities/_print.scss`, the article spacing in `theme/_styles.scss`, grid, flow, link and navbar selectors | Source inspection, 2026-11-09 | Verified |
| A `div` panel would keep its bands semantic | `dialog > div > header` is exposed as `banner` and its footer as `contentinfo`; inside `section` (unnamed) they are section header and footer and the section is not in the tree, as with `article` (which is exposed as article) | Chromium 149.0.7827.55, CDP `Accessibility.getFullAXTree` on a fixture | Invalid |
| `dialog > div` as a panel in every build is safe for consumers | It would restyle wrappers consumers already put in dialogs (portals, their own panels), with no class to opt out in the classless build | CSS review, from the source | Invalid |
| `.card` written as a plain class would change weights inside the layer | `:has(article, .card)` would weigh (0,1,0) and beat `a.secondary`; adding `.card` to the navbar exclusion would lift the navbar's link rules above a breadcrumb's | CSS review, computed from the selectors | Reported |
| Firefox and WebKit expose a dialog's `div > header` the same way | Not dumped from their accessibility trees here |: | Reported |

Implementation results, 2026-11-10, over `dist/cirth.min.css` SHA-256 `69b249afce3addb16b1e7c15e0fb9282dab28339fb7df32bacb17bb74726c975`; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `section.card`, `div.card` and `form.card` compute what `article` computes, with its bands, in default and scoped | Card, header and footer properties | `tests/card-class.spec.js` | Verified |
| A `section.card` dialog panel opens, sizes and paints as an `article` panel; the close control floats left in RTL; print removes the height cap | Same file | `tests/card-class.spec.js` | Verified |
| A grid mixing article, `section.card` and `div.card` with footers keeps equal heights and footers on the bottom edge | Same file | `tests/card-class.spec.js` | Verified |
| A link around a `.card` keeps the card's ink, `a.secondary` keeps its own, two section cards are a group apart, a header nav inside a card is not a navbar | Same file | `tests/card-class.spec.js` | Verified |
| Classless draws only `article` | Same file | `tests/card-class.spec.js` | Verified |
| The documented search and menu dialogs keep their look with `section.card` | `tests/shell-overlays.spec.js`, `tests/docs-stack.spec.js` in the full behavior run | Three engines | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| A class, `.card`, in the class builds | Markup review | A presentation class on the element the content calls for beats a false article |
| The weight of `article` through `:is(article, :where(.card))` | Cascade parity | The two forms of one card must lose and win against the same rules |
| `section.card` for a banded card or dialog panel | Accessibility tree | It keeps header and footer out of the page's landmarks without announcing anything |
| Classless keeps `article` only | Compatibility | Structural matching of `div` would restyle consumer markup with no way out |
| Rejected: `dialog > div` in every build | Accessibility tree, CSS review | Landmarks inside the modal; restyles existing wrappers |
| Rejected: `dialog > form` as a panel | Accessibility tree | A form does not scope header and footer either |
| Rejected: case-by-case `div` bands | Scope | It would need band classes; a card without bands is already a div card |

## Acceptance

- [x] Computed styles of `article`, `section.card`, `div.card` and
      `form.card` are identical for the card's properties, in the default
      and scoped builds; nothing for `.card` in the classless builds.
- [x] A dialog with `section.card` opens, closes, transitions and prints as
      one with `article`; the close control mirrors in RTL.
- [x] A grid mixing `article` and `section.card` with footers keeps equal
      heights with footers on the bottom edge.
- [x] A link around a `.card` keeps the card's ink; `a.secondary` keeps its
      own; a header nav inside a `.card` is not a navbar.
- [x] Two adjacent cards are a group apart; component exclusion and token
      checks pass.
- [x] Card and Modal pages teach the choice of element: article for a
      self-contained item, `section.card` for a titled part of a page or a
      dialog panel with bands, `div.card` without bands, `.table-frame`
      for a data table; and they state the classless limit.

## Migration

| If you | Then |
| --- | --- |
| Already use `class="card"` | It now draws Cirth's card. Rename yours, or reset padding, border, radius, background, shadow and the band margins |
| Wrote `<article>` only to get the frame | Change the element to what the content is and add `.card`; nothing else changes |
| Use the classless build | Nothing changes; `article` is still the card |
