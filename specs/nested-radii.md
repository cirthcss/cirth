# Nested radii

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 2; maintainer decision of 2026-12-05 |
| Status | Implemented in the working tree, 2026-12-09 (phase 3, uncommitted, on top of spec 1); the Foundations page waits for phase 4; Draft of 2026-12-06 below |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes, visually: nested corners change by up to 1px; dropdown rows become rounded; the dropdown panel takes the container radius and a 4px inner padding; no token or class changes |
| Related / supersedes | Revises [radius relations](radius-relations.md): the two radii stay, but the dropdown list moves from the control kind to the container kind, and its decision "The dropdown list keeps the control radius" and its "Not promised: concentric corners" are superseded where Cirth's structure puts a child against a corner; replaces the hand-written `$chosen-radius` of [choice presentation and motion](choice-presentation-and-motion.md) with the rule |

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
| Corner cells of a card whose body is a table | 9px | 1px | 8px, on the corner each touches |
| Controls in a card's padding | 9px | 17px | 6px, their own |

The chosen segment and the dropdown rows take the corner's value on all
four corners, those that touch no corner included, so every segment and
every row has one shape. A band, a flush figure and a corner cell have no
radius of their own (`r = 0`), where the rule is exactly `max(0, R − d)`.
The panel's 4px padding lies around the rows, never between them: the
rows still tile (D18).

The dropdown list's old reason for the control radius, a hover fill that
would show past a larger curve, no longer holds: the rows stand 4px
inside the panel and follow its curve.

Presets that change the radius tokens get the same relations: with the
radius tokens at 0 every child is square.

The rule is one Sass function, `nested-radius($R, $d, $r)` in
`src/helpers/_metrics.scss`, written where its inputs resolve; it is not
a public token or class.

Not promised:

- The rule does not reach children an author places against a corner in
  application CSS; the documentation gives the formula for them.
- Firefox resolves the ratio only when its lengths share a unit. The
  library's are rem; with a length token overridden in px, Firefox gives
  a dropdown row or the chosen segment a radius between `R/2` and `r`
  instead of the rule's. Bands, figures and corner cells need no ratio
  and hold in every engine.
- A length token written as a bare `0` (Metro's `--cirth-radius-none`)
  makes these expressions invalid at computed-value time, and the corner
  comes out square. For Metro that is the intended result; an author's
  unitless `--cirth-border-width: 0` squares the bands inside a rounded
  card.
- At `d = R = 0` the expression gives 0, not `r`; Cirth's structures
  never reach it.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Bands 8px, segmented choice 4px, dropdown rows 4.66667px with the formula | Computed `border-radius`, 2026-12-05 | Target on `dist/cirth.css` from the `src/` of `2b04d6433`, Chromium 149 | Verified (Chromium only) |
| `.group` paints no border, so its children's edges are its outer edge (`d = 0`) | Computed `border-top-width` 0px on `dist/cirth.min.css` `f32d8009`, 2026-12-06 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Media flush in a card's band at 8px | Not built | None | Reported; measured on 2026-12-09, below |
| Card bands take the card's full radius today (D6) | `border-top-*-radius: var(--cirth-card-border-radius)` on the top band and the same on the bottom band | `src/components/_card.scss` | Verified by reading |
| The segmented choice is concentric by hand today | `$chosen-radius: max(0px, calc(var(--cirth-border-radius) - #{$inset}))` | `src/forms/_segmented.scss` | Verified by reading |
| `tan()`, `atan2()` and `clamp()` are at the floor | Chrome 111, Firefox 108, Safari 15.4 | `@mdn/browser-compat-data` 8.1.12 | Verified against the data |
| The rule holds in Firefox and WebKit | Not measured | None | Reported; measured on 2026-12-09, below |
| Implementation: card and dialog bands, a flush figure's header and a table card's corner cells 8px in the 9px card; the chosen segment 4px in the 6px track; the dropdown panel 9px with 4px of padding and its link and label rows 4.67px; a control in a card's padding 6px; a `.group`'s outer corners 6px and its joined corners 0. Material: 11px, 6px, 12px and 7px; Metro: all 0 | Computed radii on `dist/cirth.css` and `dist/presets/*.css` built from the working tree, 2026-12-09; `tests/nested-radii.spec.js`, which works the expected values out of each theme's tokens and failed on the spec 1 build (bands at the card's radius, a panel without padding) | Chromium 149, Firefox 151, WebKit 26.5 (Playwright 1.61.1) | Verified |
| `tan(atan2())` compiles unchanged through Sass 1.100.0 and the minifier | The expression in `dist/cirth.css` and `dist/cirth.min.css` | Build of 2026-12-09 | Verified |
| Review findings of 2026-12-09: the published radius relations still kept the dropdown list at the control radius; Metro passed through an invalid declaration, and no theme reached `d ≥ R`; a nav's current dropdown row stayed square under the nav's highlight; the bands had moved to logical radii without a record; the test had no dialog, label, end corners, right to left or other builds | `cirth-css-reviewer`, by reading the source, 2026-12-09 | Source | Reported; each answered in the rows below or in the text above |
| After the review: Plain (`d ≥ R`, rows at their own 2px), square radii and square containers in rem (`R = 0`: bands 0, rows at their own 6px), a dialog's bands, a label row, a nav's current row, the four corner cells, right to left and the scoped, classless and classless scoped builds all follow the rule; the bands use physical radii again, as the card's margins do | `tests/nested-radii.spec.js`, 2026-12-09 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Firefox rejects `atan2()` with a px and a rem length at parse time, and through `var()` returns a wrong ratio (12.64 for 1px over 0.5rem, instead of 0.125); one unit gives the right value; `atan2(5px, 0px)` gives 0 there and the rule's `r` elsewhere | Probes of 2026-12-09 on a bare element | Firefox 151 against Chromium 149 and WebKit 26.5 | Verified; the band case needs no ratio, the ratio's floor is in rem |
| The floor engines (Chrome 123, Firefox 130, Safari 18.2) resolve the expression, mixed units included | Not run | None | Reported |
| Behavior suite with spec 2: 3,978 passed and 39 skipped across Chromium, Firefox and WebKit, none failed; lint, `check:dist`, `check:prefix`, `check:exclusion` and `check:tokens` pass | `npx playwright test --config=playwright.behavior.config.js` (three behaviour projects, `--no-deps` after `docs:build`) on an isolated copy of the working tree, 2026-12-09 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A hovered link row reads rounded 4px inside the panel, whose corner follows the same curve; a keyboard-focused row's ring, drawn 2px outside the row, now fills the panel's 4px and touches its edge, where before it ran past it | Captures at 4x of link and label rows, one hovered and one focused, light and dark, 1440 and 390px, 2026-12-09 (scratchpad, not kept) | Chromium 149 | Verified; the ring inside the row is X1 ([dropdown command rows](dropdown-command-rows.md)) |
| At 390px the fixture's Actions panel runs past the viewport, with or without this spec; the 4px padding makes it 8px wider | `cirth-ux-reviewer` on the captures of the spec 1 and spec 2 builds, 2026-12-09 | Chromium 149 captures | Reported; the toolbar's layout belongs to [application layout](application-layout.md) |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| The rule above | Maintainer, 2026-12-05 | Concentric where the curves read together, consistent where they do not, continuous for every `r` |
| Only where Cirth's structure puts the child against the corner | Design | A control cannot know its position; a blanket rule would change every control in a card |
| Radii stay rem tokens | Design | One control radius across text sizes |

## Acceptance

- [x] Bands, segmented choice, dropdown rows, `.group` corners and flush media follow the rule in the default theme and in the presets, light and dark, three engines (`tests/nested-radii.spec.js`, new).
- [x] D6 fixed, with a test that failed before.
- [x] Controls in a card's padding keep 6px.
- [ ] Foundations documents the rule and the formula for application CSS.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Card bands 1px tighter; segmented choice 5px to 4px | Everyone, visually | Nothing |
| Dropdown panel: container radius and 4px inner padding; rows rounded | Everyone, visually | Nothing |

## Open questions

None open: tabs joined to a panel left the core with tabs (maintainer,
2026-12-07).
