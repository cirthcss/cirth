# Interactive card links

| | |
| --- | --- |
| Issue | Maintainer request, 2026-11-15 |
| Status | Draft; not implemented |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0 |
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

- `a.card[href]` is block-level outside a grid and uses card surface, border,
  spacing, ink and radius. Its text is not painted as a paragraph link.
- Hover, active, focus and visited do not underline the card's title,
  description or CTA through the anchor's decoration. Explicit semantic
  decorations inside the content, such as deleted text, remain intact.
- Hover and press provide coherent surface/border feedback. Focus is an
  immediate, visible outer outline. No content is clipped by the card.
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
| Proposed states preserve contrast, focus and parity | Acceptance work below | Not implemented | Reported |

## Decisions

Use native href plus the existing primitive. Reject fake card buttons and a
second opt-in. Keep one link per whole-card target; do not create nested
anchors for CTA text. Surface/border motion reuses existing tokens and
respects reduced motion; no mandatory elevation jump or whole-card scaling.

## Acceptance

- [ ] Standalone link and grid item both have correct layout and paint.
- [ ] All presets, schemes, forced colors, RTL, long labels and zoom retain
      a visible target, clear focus and readable content.
- [ ] No nested interaction or unexpected landmark is taught in the docs.
- [ ] Passive, table and multi-action cards retain their contracts.
- [ ] Lint, build, check:dist, targeted behavior and demo-boundary checks pass.
- [ ] Card docs and the docs overview use the implemented primitive.

## Migration

Remove redundant local card-link paint after the new default is verified.
Keep application grid and height rules. Existing `a.card[href]` becomes a
block card; authors relying on inline card fragments must change markup or
explicitly own that exceptional presentation. Existing inner links remain
valid in passive cards. No global conversion of articles to links.

## Open questions

Final hover/press paint requires a rendered comparison in all presets.
This does not license new card-specific tokens without evidence.
