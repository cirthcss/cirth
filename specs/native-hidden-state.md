# Native hidden state across component layouts

| | |
| --- | --- |
| Issue | Follow-up to docs review, 2026-11-15 |
| Status | Draft; not implemented |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0 |
| Breaking | Yes for the legacy `[aria-hidden="false"][hidden]` reveal exception; ordinary hidden leakage is a bug fix |
| Related / supersedes | Refines visibility enforcement within [cascade layer](cascade-layer.md); preserves author overrides outside the layer and [print visibility](print-visibility.md) |

Make ordinary hidden elements stay non-rendered under Cirth's own layout
rules, while retaining native Hidden Until Found behavior.

## Scope and API review

Outcome: **Native default**. No class, token or author opt-in. Cirth already
declares this intent in `src/content/_misc.scss`. Layout components and
native controls must honor the same state; an application CSS recipe would
require authors to repair the framework on each use.

## Contract

- An ordinary hidden element does not render or become a Tab target merely
  because a Cirth component or input sets display. Cover all four builds.
- Hidden Until Found retains the browser's reveal path and containment.
  Match its enumerated value without sensitivity to ASCII letter case.
- Retire the rule that reveals/clips `[aria-hidden="false"][hidden]`.
  ARIA does not become a replacement for the element's rendering state.
- Do not enforce this through an unlayered `!important`, add a force-hidden
  utility or remove the consumer's documented ability to override layered
  CSS. The task corrects conflicts internal to Cirth's styles.
- Hidden remains distinct from inert and visually hidden accessible text.
  Existing `.sr-only` and `.sr-only-focusable` retain their responsibilities.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current display rules render ordinary hidden components and radio/switch inputs | 21 cases across four CSS artifacts, full SHA-256 hashes in evidence | Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Uppercase UNTIL-FOUND is forced to display none; legacy ARIA exception renders a clipped box | Same probe and source inspection | Named artifacts in audit | Verified |
| Corrected cascade honors the new contract and author overrides | Not implemented | Acceptance below | Reported |

## Decisions

Honor the HTML state instead of adding opt-outs to each demo. Select the
smallest complete cascade/selector fix after testing all conflicting
display rules, rather than patching only the original list of components.

## Acceptance

- [ ] Hidden states and values cover components, forms, commands, layout,
      classless semantic groups and scoped wrappers in three engines.
- [ ] Real Tab order excludes hidden controls; removing hidden restores
      the component, including its layout and states.
- [ ] Until-found remains revealable and keeps its native box semantics;
      mixed-case values and descendants are covered.
- [ ] Legacy reveal examples migrate to the appropriate visual-hiding helper.
- [ ] Printing, exclusion boundaries, author cascade and classless output hold.
- [ ] Lint/build/check:dist and focused regression tests pass.

## Migration

Remove hidden when content should be rendered. Use `.sr-only` for accessible
text hidden only visually and `.sr-only-focusable` for the supported focus
reveal pattern. Consumers using the legacy ARIA/hidden combination must
choose the correct native state or helper instead. No migration is needed
for authors who expected ordinary hidden components to stay hidden.

## Open questions

The minimal selector strategy remains to be chosen against the matrix.
Document any component-exclusion limitation discovered before implementation.
