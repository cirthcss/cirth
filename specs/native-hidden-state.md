# Native hidden state across component layouts

| | |
| --- | --- |
| Issue | Follow-up to docs review, 2026-11-15 |
| Status | Branch implementation over `eb8ce232c`, 2026-11-16 to 2026-11-17, committed in `075b7f0dc`, unreleased; Draft of 2026-11-15 below its history |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0; `dist/cirth.min.css` `6bf30e50…6689` |
| Breaking | Yes for the legacy `[aria-hidden="false"][hidden]` reveal exception; ordinary hidden leakage is a bug fix |
| Related / supersedes | Refines visibility enforcement within [cascade layer](cascade-layer.md); preserves author overrides outside the layer and [print visibility](print-visibility.md) |

Make ordinary hidden elements stay non-rendered under Cirth's own layout
rules, while retaining native Hidden Until Found behavior.

## Scope and API review

Outcome: **Native default**. No class, token or author opt-in. Cirth
declared this intent in `src/content/_misc.scss`; the rule now lives in
`src/utilities/_accessibility.scss`. Layout components and
native controls must honor the same state; an application CSS recipe would
require authors to repair the framework on each use.

## Contract

- An ordinary hidden element does not render or become a Tab target merely
  because a Cirth component, control or layout class sets display. One rule
  enforces it in all four builds:
  `[hidden]:not([hidden="until-found" i], embed) { display: none; }`, at
  (0,2,0), after every component (`src/utilities/_accessibility.scss`; the
  utilities after it weigh less), outside the component markers, so it also
  holds inside `.no-cirth`.
- No Cirth rule that sets a display on an element outweighs it, or weighs
  as much and comes later. `scripts/check-dist.js` holds every build,
  expanded and minified, to that, `@media` and `@container` rules included.
  Two rules were lowered for it: a line of actions' text link,
  `.actions:not(td, th) > :where(a:not(…))`, from (0,2,2) to (0,1,1), and the
  display of an open popover, `:where(:not(dialog)):popover-open`, from
  (0,2,1) to (0,2,0), split from the rest of the open state.
- Hidden Until Found retains the browser's reveal path and containment.
  Its value matches without sensitivity to ASCII letter case. Cirth repeats
  the HTML rendering rule
  `[hidden="until-found" i]:not(embed) { content-visibility: hidden; }`, so
  a component's display does not show the content in an engine that only
  knows the ordinary hidden state. An `embed` is left out as the HTML rules
  leave it: they draw a hidden embed instead of removing it, so Cirth sets
  no margin, padding, border or shadow on `embed[hidden]` and the engine's
  own box stays as it is (F2 of the follow-up audit, 2026-12-07).
- `[aria-hidden="false"][hidden]` no longer reveals or clips anything.
  ARIA does not become a replacement for the element's rendering state.
- Not enforced through `!important`, a force-hidden utility or a sub-layer:
  an unlayered author rule still shows a hidden element it chooses to.
- Hidden remains distinct from inert and visually hidden accessible text.
  Existing `.sr-only` and `.sr-only-focusable` retain their responsibilities.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current display rules render ordinary hidden components and radio/switch inputs | 21 cases across four CSS artifacts, full SHA-256 hashes in evidence | Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Uppercase UNTIL-FOUND is forced to display none; legacy ARIA exception renders a clipped box | Same probe and source inspection | Named artifacts in audit | Verified |
| Corrected cascade honors the new contract and author overrides | Not implemented when written (2026-11-15); see the implementation results below | Acceptance below | Reported, superseded by the rows below |

Implementation results, 2026-11-16 to 2026-11-17, Playwright 1.61.1 with Chromium
149.0.7827.55, Firefox 151.0 and WebKit 26.5, over the working tree's
`dist/` (`cirth.min.css` SHA-256
`f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38`; scoped
`619ade197d7c67b1251b3e3be3cf5b96062d3622daa0297a95f823542081416d`, classless
`4ca798d3a5aa37fd1d46e29a19d95ca11155eb09a74b9a4d4650237607ce13e7`, classless
scoped `c6ac2a3ad9b2f40a2daace991f2f44d17b899f860552e47d2372347ae59eb04f`).

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The baseline leaked more than the audit listed | On the baseline `dist/`, the new matrix also rendered a hidden checkbox, a link with `role="button"`, a label after a checkbox, a hidden segmented option, an open popover and `.actions` inside `.no-cirth` | `tests/hidden-state.spec.js` against `6bf30e50…6689`, three engines | Verified |
| No hidden element renders in any build | 38 cases (fewer in the classless builds, which lack the classes) (components, controls, commands, layout, classless groups, `hidden=""`, `hidden="false"`, dropdown item, dialog close and back links) report no box and `display: none` | `tests/hidden-state.spec.js`, four builds, three engines | Verified |
| Tab skips hidden controls; removing hidden restores the layout | Focus goes from the control before to the one after; restored displays match the components' own | Same file | Verified |
| Until-found keeps the browser's path in any case | `until-found`, `UNTIL-FOUND`, `Until-Found`: not display none, `content-visibility: hidden`, content not visible; a fragment fires `beforematch`, removes the attribute, restores layout and Tab | Same file, three engines (each reports `onbeforematch`) | Verified |
| Author rule, `.no-cirth` and print | An unlayered `display: block` wins; hidden holds inside `.no-cirth` and under print media | Same file | Verified |
| The invariants catch what they guard | Injected into a copy of this `dist/`, each of these fails `node scripts/check-dist.js` (Node 24.18.0): `.badge.badge.badge { display: inline-block }` in `cirth.css` and the same in `cirth.min.css`; a second `display` in one block; `content-visibility: visible` at (0,2,0); a named duration in `transition`, in `transition-delay`, in a custom property alias, and under `@media not (prefers-reduced-motion: no-preference)` or a list with `print`. The baseline `dist/` (`6bf30e50…6689`) fails both invariants | Mutation runs, 2026-11-16 | Verified |
| The classless recipe keeps text for assistive technology | A `.visually-hidden` rule of the page's own on a button's text: Chromium's accessibility tree names the button "Close the dialog"; a `hidden` paragraph with `aria-hidden="false"` is absent | CDP `Accessibility.getFullAXTree`, Chromium 149.0.7827.55, `cirth.classless.css` | Verified |
| Engines of the floor without until-found show a component's empty box, its content not rendered and not revealable | Firefox before 139 and Safari before 18.4 lack the value, per MDN compatibility data read 2026-11-16 (Firefox 139 to 147 marked partial, without detail of what is missing); there the browser treats it as hidden, Cirth's `content-visibility` skips the content, and neither find-in-page nor a fragment reveals it; not run here | MDN; no engine of the floor available | Reported |
| A hidden `embed` with valid content and the card class took the card's padding, border, shadow and flow margin; after the fix it keeps the engine's own box (0 × 0 in Chromium and WebKit, the content's size in Firefox) | `tests/hidden-state.spec.js`, "a hidden embed keeps the engine's own box": failed in the classes builds before the fix, passes after, four builds, on `dist/` built from the working tree of 2026-12-07 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |

## Decisions

Honor the HTML state instead of adding opt-outs to each demo. One rule at
the end of the sheet, at a natural weight, and an invariant over every
display rule, rather than patching a list of components. Rejected:
repeated attribute selectors or fictitious ids to raise the weight (opaque),
`!important` inside the layer (an unlayered author rule could no longer show
an element), excluding `[hidden]` in each component (incomplete).

Layout relations that step over children "never rendered"
(`$unrendered-selector`, a group's visible members, a segmented group's
ends, a table card's rows, a grid's footer) treat `hidden="until-found"`
as hidden too: its content is not shown until found, and changing each of
those selectors would raise their weight. Put until-found on a plain
wrapper, which the docs advise. The segmented group's row/column threshold
counts hidden options as well. Both are recorded limits.

## Acceptance

- [x] Hidden states and values cover components, forms, commands, layout,
      classless semantic groups and scoped wrappers in three engines.
- [x] Real Tab order excludes hidden controls; removing hidden restores
      the component, including its layout and states.
- [x] Until-found remains revealable and keeps its native box semantics;
      mixed-case values and descendants are covered.
- [x] Legacy reveal examples migrate to the appropriate visual-hiding
      helper: `.sr-only`, or the documented rule of the page's own in a
      classless build.
- [x] Printing, exclusion boundaries, author cascade and classless output hold.
- [x] Lint/build/check:dist and focused regression tests pass.
- [ ] Find-in-page reveal checked by hand (automated: fragment only).

## Migration

Remove hidden when content should be rendered. Use `.sr-only` for accessible
text hidden only visually and `.sr-only-focusable` for the supported focus
reveal pattern. In a classless build, which has no `.sr-only`, write the same
rule as the page's own CSS, as Screen-reader only documents. Consumers using
the legacy ARIA/hidden combination must choose the correct native state or
helper instead. No migration is needed for authors who expected ordinary
hidden components to stay hidden.

## Open questions

None for the contract. Manual checks outstanding: find-in-page in each
engine, and an engine of the floor without until-found.
