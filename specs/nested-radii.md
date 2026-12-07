# Nested radii

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 2; maintainer decision of 2026-12-05 |
| Status | Draft, 2026-12-06 |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes, visually: nested corners change by up to 1px; dropdown rows become rounded; the dropdown panel takes the container radius and a 4px inner padding; no token or class changes |
| Related / supersedes | Extends [radius relations](radius-relations.md) (the two radii stay); replaces the hand-written `$chosen-radius` of [choice presentation and motion](choice-presentation-and-motion.md) with the rule |

A surface nested against its parent's corner follows the parent's curve
when it is close, and takes its own radius when it is far. Today only the
segmented choice is nearly concentric, by hand (it subtracts its inset
from the track's radius, not the track's border too: 5px); card bands take the card's full
radius (D6) and dropdown rows are square. Nothing changes for an element
that does not sit against a parent's corner.

## Scope and API review

Outcome: **Native default.** The rule applies inside Cirth's own
components, where the structure guarantees that a child touches the
parent's corner. No class or token is added.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| The rule below, applied where the structure is known | Card bands 8px, segmented choice 4px, dropdown rows 4.67px, controls in a card's padding keep 6px (target, Chromium 149) | **Chosen** |
| `max(R/4, R − d)` | The same control would get 2.25px in a card's corner and 6px elsewhere | Rejected |
| Concentric until `d = 2R` | A control in a card's 16px padding gets 5.6px instead of its 6px | Rejected |
| A public token or helper for authors' own nesting | No demonstrated general need beyond Cirth's components; the formula is documented for application CSS | Not now |
| Radii of controls in `em` | A 12px badge or a 13px label would get a different radius from a 14px button for no visible gain | Rejected; radii stay rem tokens |

## Contract

With `R` the parent's radius, `d` the distance from the parent's outer edge
to the child's outer edge (the parent's border included) and `r` the
child's own radius:

| Distance | Child radius |
| --- | --- |
| `d ≤ R/2` | `R − d`: concentric |
| `R/2 < d < R` | a straight line from `R/2` to `r` |
| `d ≥ R` | `r`: the child's corner lies past the centre of the parent's arc |

As one expression:
`max(R − d, R/2 + (r − R/2) × clamp(0, (d − R/2) / (R/2), 1))`. The
ratio of two lengths is written `tan(atan2(a, b))`, which the floor
supports. The radius never jumps, for any `r`.

Where it applies, in the default theme:

| Child | R | d | Radius |
| --- | --- | --- | --- |
| Card and dialog bands (top and bottom) | 9px | 1px | 8px (D6) |
| Segmented choice in its track | 6px | 2px | 4px |
| Dropdown row in its panel | 9px | 5px | 4.67px (today the rows are square in a 6px panel without inner padding; the panel takes the container radius, 9px, and a 4px padding) |
| Joined field and button in a `.group` | the group's | 0px (the group paints no border; its children's borders are the outer edge) | the group's radius on the outer corners, unchanged |
| Media flush in a card's band | 9px | 1px | 8px |
| Controls in a card's padding | 9px | 17px | 6px, their own |

Presets that change the radius tokens get the same relations: at radius 0
every child is square.

Not promised: the rule does not reach children an author places against a
corner in application CSS; the documentation gives the formula for them.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Bands 8px, segmented choice 4px, dropdown rows 4.66667px with the formula | Computed `border-radius`, 2026-12-05 | Target on `dist/cirth.css` from the `src/` of `2b04d6433`, Chromium 149 | Verified (Chromium only) |
| `.group` paints no border, so its children's edges are its outer edge (`d = 0`) | Computed `border-top-width` 0px on `dist/cirth.min.css` `f32d8009`, 2026-12-06 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Media flush in a card's band at 8px | Not built | None | Reported |
| Card bands take the card's full radius today (D6) | `border-top-*-radius: var(--cirth-card-border-radius)` on the top band and the same on the bottom band | `src/components/_card.scss` | Verified by reading |
| The segmented choice is concentric by hand today | `$chosen-radius: max(0px, calc(var(--cirth-border-radius) - #{$inset}))` | `src/forms/_segmented.scss` | Verified by reading |
| `tan()`, `atan2()` and `clamp()` are at the floor | Chrome 111, Firefox 108, Safari 15.4 | `@mdn/browser-compat-data` 8.1.12 | Verified against the data |
| The rule holds in Firefox and WebKit | Not measured | None | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| The rule above | Maintainer, 2026-12-05 | Concentric where the curves read together, consistent where they do not, continuous for every `r` |
| Only where Cirth's structure puts the child against the corner | Design | A control cannot know its position; a blanket rule would change every control in a card |
| Radii stay rem tokens | Design | One control radius across text sizes |

## Acceptance

- [ ] Bands, segmented choice, dropdown rows, `.group` corners and flush media follow the rule in the default theme and in the presets, light and dark, three engines (`tests/nested-radii.spec.js`, new).
- [ ] D6 fixed, with a test that failed before.
- [ ] Controls in a card's padding keep 6px.
- [ ] Foundations documents the rule and the formula for application CSS.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Card bands 1px tighter; segmented choice 5px to 4px | Everyone, visually | Nothing |
| Dropdown panel: container radius and 4px inner padding; rows rounded | Everyone, visually | Nothing |

## Open questions

None open: tabs joined to a panel left the core with tabs (maintainer,
2026-12-07).
