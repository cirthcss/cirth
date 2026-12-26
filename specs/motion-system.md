# Motion system

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 4; visual target variant C |
| Status | Implemented in the working tree, 2026-12-10 (phase 3, uncommitted, on top of specs 1 to 3); CSS, accessibility and UX reviews applied 2026-12-10; **amended 2026-12-10**: no hover lift (maintainer, open question 2); Draft of 2026-12-06 below |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: `--cirth-transition` and `--cirth-control-press-offset` change value; overlays, controls and the segmented choice move differently; under reduced motion overlays keep a short fade; the `check:dist` motion invariant extends to new names; under reduced motion a pressed button no longer shifts; twelve tokens are added |
| Related / supersedes | Revises the motion of [default theme refresh](default-theme-refresh.md), the module `src/utilities/_reduce-motion.scss` and the `check:dist` motion invariant; branch †: the motion clauses of [choice presentation and motion](choice-presentation-and-motion.md) |

Motion becomes a system: durations by size and direction, entrances that
decelerate, exits that accelerate, a spring for overlays, feedback on
controls, and a glider for the segmented choice. Today one token (200ms,
decelerating) times everything and overlays move 4px at 99% scale, which
reads as a plain fade. If you override `--cirth-transition`, read the new
tokens. Reduced motion still stops Cirth's movement, and yours where it
reads `--cirth-transition` or sits in a cascade layer before Cirth's;
Cirth's own overlays keep a 150ms fade so they do not flash.

## Scope and API review

Outcome: **Native default**, with a **justified core extension** of
twelve tokens (thirteen until the lift was dropped, 2026-12-10).

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep one transition token | Cannot express exits shorter than entrances or a spring (design review, 2026-12-01) | Rejected |
| Semantic duration and easing tokens, one per value the patterns use | Presets tune the character (Metro: quick, no spring) in one place; a literal value would escape both the presets and `check:dist` | **Chosen** |
| Separate travel durations for menus (400ms in variant C) and dialogs (420ms) | 20ms apart on a spring; the frame sequences do not show the difference (UX review, 2026-12-06) | Rejected: one travel duration, 420ms |
| Motion classes (`.animate-*`) | Motion belongs to native states and components | Rejected |
| A script for the glider | Cirth ships no runtime | Rejected; anchor positioning as an enhancement |

API cost: twelve tokens added. Durations: `--cirth-motion-press`,
`-state`, `-small-in`, `-small-out`, `-large-in`, `-large-out`,
`-travel`, `-glide`. Easings: `--cirth-ease-enter`,
`-exit`, `-state`, `-spring`.
`--cirth-duration-*` and `--cirth-ease-in`, `-out`, `-in-out` stay as
primitives. `--cirth-transition` keeps its name and becomes the state
transition; `--cirth-control-press-offset` keeps its name and changes
value. Design tokens (DTCG) export: the durations and the cubic easings are typed;
`--cirth-ease-spring` (`linear()`) is `unrepresented`; `check:tokens`
records the additions.

## Contract

### Tokens (values of variant C)

| Token | Value | Use |
| --- | --- | --- |
| `--cirth-motion-press` | 90ms | A press landing |
| `--cirth-motion-state` | 150ms | Hover, focus halo, fills and edges; the reduced fade |
| `--cirth-motion-small-in` / `-small-out` | 220ms / 140ms | Opacity of menus, popovers and the dialog panel in; menus and popovers out |
| `--cirth-motion-large-in` / `-large-out` | 320ms / 200ms | The dialog's dim in; the dialog's dim and panel out |
| `--cirth-motion-travel` | 420ms | Travel of the dialog panel, menus and popovers |
| `--cirth-motion-glide` | 280ms | The segmented glider |
| `--cirth-ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances, the glider |
| `--cirth-ease-exit` | `cubic-bezier(0.5, 0, 0.75, 0)` | Exits |
| `--cirth-ease-state` | `cubic-bezier(0.25, 0.1, 0.25, 1)` | State changes |
| `--cirth-ease-spring` | a damped oscillation sampled into `linear()`: about 9% past the end, under 1% back | Overlay travel |
| `--cirth-control-press-offset` | 0.5px (today 1px) | How far a pressed button lands below its rest |
| `--cirth-transition` | `var(--cirth-motion-state) var(--cirth-ease-state)` | Every state transition |

The spring is a damped harmonic oscillator (damping 0.6, 10 radians per
duration) sampled at 25 points; the points are generated, not copied.

### Patterns

| Pattern | Entrance | Exit |
| --- | --- | --- |
| Dialog | dim: opacity, `large-in`; panel: from 94% scale and 24px lower, opacity `small-in`, travel `travel` on the spring | dim and panel `large-out`, exit easing, the panel to 97% and 4px |
| Menu, popover | from 95% and 4px towards the anchor side, opacity `small-in`, travel `travel` on the spring; a menu grows from its top corner at the trigger's start edge, a popover from its centre ([application patterns](application-patterns.md) places it) | opacity and travel `small-out`, exit easing (popovers; see the floor for menus) |
| Button | fill and shadow `state`; under the pointer it does not move (maintainer, 2026-12-10); press lands `--cirth-control-press-offset` below rest in `press`, its shadow settling with it. Not the dialog's close controls (`.close`, `[rel="prev"]`), the members of a `.group` or of a search, dropdown row buttons, a dropdown trigger, which anchors its panel, or the quiet variants `.outline` and `.ghost`, which sit on their surface ([depth and light](depth-and-light.md), [dropdown command rows](dropdown-command-rows.md)) | release `state` |
| Card link | the edge `state`; press lands `--cirth-control-press-offset` below rest in `press`, as a button | release `state` |
| Focus | the ring at once; the halo `state` | the halo fades `state` |
| Fields and choice marks | fill, edge and halo `state` | same |
| Segmented | the chosen surface glides to the new option over `glide` with the entrance easing (not the spring, which would leave the track) | same |
| Table rows | hover fill `state` | same |
| Accordion | content height through `::details-content`, gated on `@supports (interpolate-size: allow-keywords) and selector(::details-content)` so engines without keyword interpolation never clip open focus rings or shadows (`A1-09`, amended 2026-12-26) | same |
| Indeterminate progress and range thumb | **Amended 2026-12-26** (`A1-08`, `A1-30`): `progress:indeterminate` draws a static centered bar when `prefers-reduced-motion: reduce` is active (only the travel animation sits inside `no-preference`); `input[type="range"]` thumb `scale(1.25)` on active drag is gated on `prefers-reduced-motion: no-preference` | same |

The segmented glider is one surface anchored to the checked option:
`anchor-name` on the checked label, `anchor-scope` on each group so that
several groups on a page do not share an anchor, `position-anchor` on the
group's `::before`, physical `left` and `right` with physical
`anchor()` values so right-to-left groups work. Each option paints its
piece of the track under the glider, which is under the options' text:
the option is positioned but no stacking context, focused or not, and its
piece, one edge outward, sits at a lower level of the group's. The pieces
are not anchored: in WebKit 26.5 a second anchored box in the group stops
the glider's transition. It applies under `@supports (anchor-scope: all)`;
elsewhere today's per-option surface stays. Firefox 151 positions the
glider but does not animate it.

Overlays travel on `translate` and `scale`, not `transform`, as buttons
press on `translate`: an author's transform composes with the travel. The
travel's resting values are set on the closed state only, so an author's
`transform` or `translate` on an open overlay holds whatever its layer.

The toast left the core on 2026-12-07 ([application
patterns](application-patterns.md)), and its entrance with it: variant C's
toast fades in and rises on the spring through the target's CSS, which
is the application's in Cirth.

### Defects fixed

- **D4.** A `details.dropdown` menu animates only on its first opening in
  Chromium. The cause, confirmed: Chromium skips the style of a closed
  details' content (`::details-content` is `content-visibility: hidden`),
  so the list keeps the style it had open and `@starting-style` does not
  apply again; a `display: none` on the closed list alone is never
  computed. The closed slot itself is not displayed
  (`details.dropdown:not([open])::details-content { display: none }`), so
  every opening starts from no style. An engine without
  `::details-content` ignores the rule (see the floor).
- **D5.** The user agent's `::backdrop` (10% black) paints at once beneath
  the dim that Cirth fades on the dialog: `dialog::backdrop` becomes
  transparent.

### Reduced motion

`src/utilities/_reduce-motion.scss` stays as it is: under
`prefers-reduced-motion: reduce` it shortens transitions and animations on
every element, restores `scroll-behavior: auto` and sets
`--cirth-transition` to an instant. It wins over Cirth's rules of lower
weight and over a consumer's rules in a cascade layer ordered before
`cirth`, and it reaches the others, and every transition built on
`--cirth-transition`, through that token. An unlayered
consumer rule wins at any weight (`src/helpers/_cascade.scss`), so its
transitions and animations keep running, as today. States change at once,
the halo appears at once, the accordion opens at once.

On top of it:

- Every movement Cirth times with a motion token, a duration token or a
  literal time (transform, translate, scale, inset, `left`, `right`, block
  size), and the press offset itself, not only their transitions, sit
  inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce` a
  pressed button does not shift and the glider jumps. A movement timed by `--cirth-transition` (the
  accordion's marker, a range thumb) stops through the token and may stay
  outside the block.
- Indeterminate loops (the progress bar, the skeleton shimmer of
  [application patterns](application-patterns.md)) sit inside
  `no-preference` with a literal period, as the progress bar does today:
  under `reduce` they are static.
- Cirth's overlays (dialog, popover, menu) declare one fade inside
  `@media (prefers-reduced-motion: reduce)`: opacity over
  `--cirth-motion-state`, with `display` and `overlay` as discrete
  transitions, at a weight above the universal rule. A panel appears and
  leaves in 150ms without moving; the dialog's panel has no fade of its
  own there, so it never leaves before the dim.
- **Amended 2026-12-26** (`A1-14`): the `aria-busy` SVG spinner includes
  `@media (prefers-reduced-motion: reduce) { g, circle { animation: none; } }`
  so it pauses into a visible static busy indicator under reduced motion.

`check:dist` extends its invariant to the new names and to literal times,
in any letter case. A transition or animation outside `no-preference` may
name only `--cirth-transition`, an instant, or, inside `reduce`, the
overlay fade (opacity, `display`, `overlay`, at most
`--cirth-motion-state`) and the utility's stop (an animation of at most
1ms). A custom property that carries a duration into a transition counts
as naming it. The definitions of `--cirth-transition` and of the duration
and motion tokens are exempt on a theme root only, where the theme and
the presets set them; the same names set on any other selector are held
to the rule. A negative delay is not a duration. The check holds its own
cases: it must refuse a transform on `--cirth-motion-travel` outside the
block, a moving reduced fade, `--cirth-transition` and
`--cirth-motion-state` redefined on a component, and a duration written
in capitals, and accept a token defined on a theme root and a negative
delay.

Not promised: an unlayered consumer's own transitions and animations are
not stopped, and an author's override of a motion token is not clamped
under `reduce`.

### Exits and the floor

Exits use `transition-behavior: allow-discrete` on `display` and
`overlay`. `overlay` exists only in Chromium: elsewhere a dialog or popover
leaves the top layer at once and its exit is not seen. Firefox does not
transition `display` with `allow-discrete`: exits are instant there. A
`details.dropdown` menu hides with its `details` (the user agent hides
closed content at once), so its exit is instant in every engine. A
popover given the `hidden` attribute while open renders no box at once:
the attribute does not play the exit ([native hidden
state](native-hidden-state.md)). Entrances work at the floor
(`@starting-style`: Chrome 117, Firefox 129, Safari 17.5), with one gap:
`::details-content` arrives in Chrome 131, so from Chrome 123 to 130 D4
remains and a reopened menu appears without its entrance. The page's
search no longer finds a closed menu's items, so it no longer opens a
menu to show them, which left the menu open under its click-away layer.

## Evidence ledger

Target values captured 2026-12-05: `dist/cirth.css` built from the `src/`
of `2b04d6433` (identical at `dd2799b1f`) plus the target CSS.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The pattern durations and curves of variant C, including the 320ms dim, 400ms menu travel, 420ms dialog travel and 280ms glide | `captures/motion/layered-light-*.json`: running animations with property, duration and easing; `target/common.css` and `target/layered.css` | Chromium 149 | Verified (Chromium only) |
| Today: one 200ms decelerating token and a 1px press offset | `src/theme/_styles.scss` | Source | Verified by reading |
| Today overlays move 4px at 99% scale | `captures/motion/current-light-*.json`, 2026-12-05 | Chromium 149 | Verified (Chromium only) |
| Today the universal rule weighs (0,1,0) and loses to a component's `transition` shorthand, so `--cirth-transition` is the lever | `src/utilities/_reduce-motion.scss`; `scripts/check-dist.js` | Source | Verified by reading |
| Every Cirth rule sits in `@layer cirth`, and an unlayered consumer rule wins at any weight | `src/helpers/_cascade.scss`; the layer check in `scripts/check-dist.js` | Source | Verified by reading |
| Reduced motion stops a consumer's movement, whatever its layer | The second draft of this spec | Review, 2026-12-06 | Invalid: only layered CSS before `cirth` and transitions on `--cirth-transition` |
| The progress bar's indeterminate loop sits in `no-preference` with a literal 1s | `src/components/_progress.scss` | Source | Verified by reading |
| Today `check:dist` recognises only `--cirth-duration-*`; a `--cirth-motion-*` name or a literal time would pass | `scripts/check-dist.js` | Source | Verified by reading |
| The accordion's height transition already sits in `no-preference` | `src/components/_accordion.scss` | Source | Verified by reading |
| D4: a reopened menu shows no transition | Three openings in one page: first `opacity, transform`, then none | `current` and target, Chromium 149 | Verified (Chromium only) |
| D5: the first frame of a dialog opening is grey | `::backdrop` computes `rgba(0, 0, 0, 0.1)` at time 0 | `current`, Chromium 149 | Verified (Chromium only) |
| The glider animates in Chromium 149 and WebKit 26.5, not in Firefox 151 | Anchor-positioned pseudo-element, `left` sampled during the transition; observed 2026-12-04, not run since the target's last change | Three engines | Reported; superseded by the implementation rows below |
| With the spring the glider overshoots its track by 9.5px | Frames at 100 and 150ms | Target before its correction, Chromium 149 | Verified (Chromium only) |
| `linear()`, `@starting-style` at the floor; `overlay` Chromium only; `allow-discrete` on `display` partial in Firefox; `anchor-scope` Chrome 131, Firefox 147, Safari 26 | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |
| Several segmented groups on one page without `anchor-scope` share one anchor | Not run | None | Reported; moot for the build, whose every group sets `anchor-scope` (two groups place their own gliders, below) |
| The display fix for D4 restores the entrance on every opening | Not yet run | None | Reported; superseded: `display: none` on the list alone did not (D4 row below), the closed slot's does |
| The overlay fade wins over the universal rule under `reduce` | Not built | None | Reported; superseded by the implementation row below (150ms fades under `reduce`) |
| Exits in Safari and Firefox | Not captured | None | Reported; superseded by the exits row below (they leave at once) |
| Implementation: a menu enters on every one of three openings with opacity 220ms on the entrance curve and travel 420ms on the spring (D4); a dialog dims in over 320ms and its panel over 220ms and 420ms on the spring; the dialog's own backdrop is transparent (D5); a raised button rises 1px under the pointer and lands 0.5px below its rest; two segmented groups each place their glider on their own checked option, and it glides over 280ms on the entrance curve in Chromium and WebKit; under reduced motion the dialog and the menu fade over 150ms without moving, a button does not move, a consumer's transition in a layer before Cirth's or on `--cirth-transition` stops and an unlayered one runs; Metro and Material do not lift | `tests/motion.spec.js` on `dist/cirth.css` built from the working tree, 2026-12-10; six of its eight cases fail on the spec 3 build | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A dialog and a popover leave on the exit curve, 200ms and 140ms, in Chromium | Same test | Chromium 149 | Verified; Firefox and WebKit leave at once, as the floor says |
| The dialog's exit never ran, before this spec too: a theme rule set `transition-duration: 0ms` on every `:focus-visible` element, and `showModal()` focuses the dialog | Bisection of the stylesheet's rules on a closing dialog, 2026-12-10 | Chromium 149 | Verified; the rule is removed (Decisions) |
| D4's cause is the skipped style of a closed details' content in Chromium; `display: none` on the closed list alone left the second opening still | Running animations on three openings, before and after each change, 2026-12-10 | Chromium 149; Firefox and WebKit reopened correctly before | Verified |
| The glider animates in Chromium 149 and WebKit 26.5, and is positioned without animation in Firefox 151 | Same test | Three engines | Verified (the earlier row was Reported) |
| `check:dist` refuses its negative case (a transform on `--cirth-motion-travel` outside the block, a moving reduced fade) and passes on the build | `node scripts/check-dist.js`, 2026-12-10 | Build | Verified; extended after the CSS review (next rows) |
| The full suite on the implementation before the reviews: 37 failures in 11 tests, each a test asserting the earlier contract (a press of one edge on `transform`, overlays at once under `reduce`, a popover within 300ms, a hover that does not move) or one of three defects: an open popover given `hidden` kept a box through its exit, the glider's anchor name was counted as a token, Plain declared six custom properties against its documented five | `npm run check:behavior` in an isolated copy, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified; the tests now assert this contract and the defects are fixed (Decisions) |
| An anchored track fill, a second anchored box in the group, stops the glider's transition in WebKit; overriding its `display` does not restore it, a box with plain insets does | Bisection of the built stylesheet, `left` and running animations of the group's `::before` after a click, 2026-12-10 | WebKit 26.5 | Verified (WebKit only) |
| The glider is painted over the track and under the options' text, in a row, a column, right to left, light and dark, with the ring visible on a focused chosen option; it glides in Chromium and WebKit | Captures at 2x, 2026-12-10 (scratchpad, volatile); the pixel and glide checks of `tests/motion.spec.js` | Chromium 149, WebKit 26.5, Firefox 151 | Verified |
| Under `reduce` a closing dialog's panel stays while its dim fades; Metro enters a menu and a dialog in 167ms on its curve; a card link lands in 90ms; an open popover given `hidden` renders no box at once | `tests/motion.spec.js`, `tests/card-link.spec.js`, `tests/hidden-state.spec.js`, each failing on the build before the fix, 2026-12-10 | Chromium 149 (the dialog's exit); three engines (the rest) | Verified |
| The focus ring has no transition; the progress loop runs when motion is allowed and is static under `reduce` | `tests/motion.spec.js`, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A pointer resting in the bottom 1px of a raised button lifts the button from under it. Chromium keeps it lifted and a click there reaches the parent: no click at 0.25, 0.5 and 0.75px from the edge, one at 1.5px. WebKit lifts and drops it in turn while the pointer rests, and the click lands. Firefox drops it back after about 450ms, and the click lands from 0.75px. Without the lift every click lands | A 36px button, pointer moved to each distance and held 480ms, then pressed for 120ms, 2026-12-10; the spec 3 build as control | Chromium 149, WebKit 26.5, Firefox 151 | Verified |
| `check:dist` holds its own cases: it refuses a transform on `--cirth-motion-travel` outside the block, a moving reduced fade, `--cirth-transition` and `--cirth-motion-state` set on a component, and `0.2S`, and accepts a token on `:root, :host` and a delay of `-32ms`; the build passes | `npm run check:dist` in an isolated copy, 2026-12-10 | Build | Verified |
| Frame strips of the implementation read as variant C: dialog open and close, menu, popover, hover, focus, segmented. Departures: the toast (Decisions), the press shadow, the menu's origin, overlays on `transform` (all corrected since). The target's segmented strip taken over the build is not evidence: C's glider lies under the build's track pieces | UX review of strips at 0 to 500ms, 2026-12-10, against the target and the 2026-12-05 capture | Chromium 149 | Verified (Chromium only) |
| After those corrections: a press moves `translate` and `box-shadow` over 90ms; menus and popovers enter on `translate` and `scale` over 420ms; under `reduce` the dialog, menu and popover only fade, over 150ms, and a press starts no transition; the dialog's panel and dim leave together under `reduce`; Metro's dialog enters in 167ms without overshoot; at 320px the dialog panel stays inside the viewport through its overshoot; the dark glider sits over its track | Strips at 0 to 500ms, light, dark, `reduce`, Metro and 320px, 2026-12-10 (scratchpad, volatile) | Chromium 149 | Verified (Chromium only) |
| A pressed button's shadow lands in 90ms; a menu's origin is its top left corner, top right right to left; an author's `transform` holds on an open menu, popover and dialog panel | `tests/motion.spec.js`, each case failing on the build before the correction, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Read two frames after their trigger, 150 to 320ms transitions were already over in Firefox under a load average of about 20; read in the trigger's own task, `tests/motion.spec.js` passes three repeats in three engines at a load average of 85 | `--repeat-each=3`, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The full suite on the final state: 4,062 passed, 47 skipped, 5 failed; the five are `accessibility-resilience` cases that hit the 216s timeout under a load average of 40 to 85, and pass on the same build run alone with two workers (12 of 12) | `npm run check:behavior` and the isolated rerun in an isolated copy, 2026-12-10; lint, `check:dist` and `check:tokens` pass | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The full suite after the amendments: 4,075 passed, 46 skipped, 5 failed, the same five `accessibility-resilience` timeouts; the file alone, with six workers in Chromium, passes 24 of 24 in 43s on both the spec 3 build and this one, so the timeouts come from sharing the machine with the other engines' workers, not from this spec | `npm run check:behavior` and the file alone, in isolated copies, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| No lift: a raised button's `translate` stays `none` under the pointer, and it still lands 0.5px below its rest when pressed | `tests/motion.spec.js`, failing on the build before, 2026-12-10 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| The 0.5px press loses a click in a button's top pixel row in Firefox: pressed at 0.25 and 0.75px from the top edge, the click reaches the parent; the same page with the offset at 0 lands every click; Chromium and WebKit land every click with the offset. The published 1px offset of 0.17.0 has the same effect | A 36px button, pointer held 250ms, pressed for 150ms, 2026-12-10 | Firefox 151; Chromium 149 and WebKit 26.5 as controls | Verified |
| No exit in Firefox and WebKit can be made in CSS: a closed popover and a closed dialog are `display: none` at the first frame, at 60 and 120ms, with Cirth and on a bare page with every form of the discrete transition | Probes of 2026-12-17 (`exit.cjs`, `exit2.cjs` in the scratchpad); `CSS.supports("overlay", "auto")` false in both | Firefox 151, WebKit 26.5; Chromium 149 fades the popover out over about 200ms | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Variant C's motion, with a long spring travel | Maintainer, 2026-12-04 | A visible spring on large panels |
| Hover lift of 1px | Maintainer, 2026-12-05 | Part of C, despite the target moving under the pointer; withdrawn on 2026-12-10 (next row) |
| The press keeps its 0.5px offset, knowing that Firefox loses a click in a button's top pixel row while it moves (ledger), as it did with the published 1px | Maintainer, 2026-12-11 | The landing stays as supporting feedback; an author who wants none sets `--cirth-control-press-offset` to 0 |
| No hover lift: under the pointer a button does not move, and `--cirth-control-lift` is removed | Maintainer, 2026-12-10, after the measured click loss (ledger) and with the buttons' lighter depth ([depth and light](depth-and-light.md), amendment) | A target that rises can leave a resting pointer behind; a button on a 2px shadow has no level to rise to |
| Glider decelerating, not on the spring | Measurement | The spring left the track |
| One travel duration for menus and dialogs (420ms). Rejected: 400ms and 420ms apart | UX review and visual audit, 2026-12-06 | 20ms on a spring is not visible in the frame sequences; one token fewer |
| Reduced motion keeps the universal rule and adds back only Cirth's overlay fades. Rejected: zeroing movement only, which would let the consumer CSS the rule stops today (in an earlier layer, or on `--cirth-transition`) run again | Accessibility review, 2026-12-06 | Nothing a reader asked to stop starts moving again |
| The theme's `:focus-visible { transition-duration: 0ms }` is removed: the ring is instant because no transition names `outline`, and the halo takes the state duration as the contract says | Bisection, 2026-12-10: it stopped every focused element's transitions, the dialog's exit among them | It contradicted the Focus pattern and broke exits |
| The glider sits two edges inside the checked option on every side, the nested radius at the track's ends; one pixel narrower than the per-option surface in the middle options | Implementation, 2026-12-10 | An anchor gives the option's border box; two edges reproduce the measured end geometry |
| A popover, centred without an anchor, enters from 0.25rem above, as a menu does | Implementation, 2026-12-10 | No anchor side to move from; the same short travel as the menu |
| Material travels on `--cirth-ease-enter` (`cubic-bezier(0.05, 0.7, 0.1, 1)`) instead of the spring | Implementation, 2026-12-10 (amended 2026-12-20 in `application-presets.md`) | Keeps Material's emphasized deceleration curve without overshoot |
| `check:dist` counts `--cirth-motion-*` tokens and literal times other than zero, ignores what a `url()` carries, and inside `reduce` accepts the overlay fade and the utility's stop (an animation of at most 1ms) | Implementation, 2026-12-10 | The contract's invariant, with the utility's own stop as its only exception |
| One token per value the patterns use, except loop periods. Rejected: literal values for transitions, which presets and `check:dist` cannot reach | CSS review, 2026-12-06 | Metro removes the spring and the long travel with tokens alone; a loop's period is not a transition |
| Each segmented option paints its own piece of the track under the glider, unanchored. Rejected: one anchored fill from the first option to the last | Measurement, 2026-12-10 | A second anchored box stopped the glide in WebKit; an option's own opaque fill had covered the glider |
| With the glider a focused option is not lifted (`z-index: auto`) | Accessibility review, 2026-12-10 | Lifted, it became a stacking context and drew its track piece over the glider; no neighbour paints a fill that could cover the ring |
| An open popover given `hidden` takes no transition | Suite, 2026-12-10 | The hidden attribute renders no box, as without Cirth ([native hidden state](native-hidden-state.md)) |
| The dialog panel's own fade lives in `no-preference` | CSS review, 2026-12-10 | Under `reduce` it left at once while the dim faded |
| A card link lands in `press` and returns in `state`, as a button | CSS review, 2026-12-10 | One press for every pressable surface |
| Metro sets every entrance, the glide and the travel to its 167ms; the exits keep the theme's | CSS review, 2026-12-10 | Its comment and this spec promised a quick character, and the defaults kept 220 to 420ms |
| Plain sets only the state duration and takes the theme's state curve instead of `ease-out` | Suite, 2026-12-10 | Its documented five declarations; Plain is to be removed by a later spec of the direction |
| The `transform` resets on group members, disabled buttons and the dialog's close control are removed | CSS review, 2026-12-10 | They cancelled the press, which now moves `translate` and excludes those controls |
| `check:dist` exempts the definitions of the motion tokens on theme roots only, reads units in any case, and does not count a negative delay | CSS review, 2026-12-10 | A component redefining `--cirth-transition` on a motion token would have escaped the invariant |
| Overlays travel on `translate` and `scale`, set on the closed state only. Rejected: `transform` with `none` on the open state | UX review, 2026-12-10 | The open state's `transform: none` replaced an author's transform in an earlier layer, and an unlayered one cancelled the travel; variant C moved them the same way |
| A menu grows from its top corner at the trigger's start edge (`top left`, `top right` right to left). Rejected: `top center` | UX review, 2026-12-10 | A start-aligned menu wider than its trigger began about 2.5% of its width inside the trigger's edge |
| A pressed button's shadow settles over `press`, with its landing | UX review, 2026-12-10 | Over `state` the button landed before its shadow; variant C times both over `press` |
| The toast's entrance is not Cirth's | Maintainer, 2026-12-07 (toasts out of the core); UX review, 2026-12-10 | Its motion goes with its behavior; whether a tinted `manual` popover takes the popover's entrance is open in [application patterns](application-patterns.md) |

## Acceptance

- [x] Durations and curves of every pattern read from the running animations in three engines (`tests/motion.spec.js`, new), matching variant C except the menus' travel (420ms, not 400ms) and the toast, which left the core.
- [x] Under `reduce`: no movement, no lift or press shift, states at once, overlay fades of 150ms, loops static; a consumer's transition on `--cirth-transition` and one in a layer before `cirth` stop as they do today, and an unlayered one keeps running, as today (tests before and after).
- [x] `check:dist` fails on the negative case and passes on the build.
- [x] D4 and D5 fixed, each with a test that failed before.
- [x] The glider in Chromium and WebKit with two groups on one page; the per-option fallback without `anchor-scope` (the rules outside `@supports`, unchanged; no engine of the three lacks `anchor-scope` to run it).
- [x] Metro and Material tune the character through the tokens.
- [ ] Foundations (motion) and Upgrading updated (phase 4), saying that the motion tokens are not zeroed under `reduce`: a consumer transition that names one outside `no-preference` keeps running.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| `--cirth-transition` 200ms decelerating to 150ms state easing | Authors who override it | Override the motion tokens |
| Press offset 1px to 0.5px | Everyone, visually | Set `--cirth-control-press-offset` |
| Overlays move visibly; dialogs on a spring | Everyone | Nothing; a preset can set `--cirth-ease-spring` to `--cirth-ease-enter` |
| Overlays fade in 150ms under reduced motion instead of appearing at once; a pressed button no longer shifts there | Readers who ask for reduced motion | Nothing |
| `check:dist` rejects motion outside `no-preference` by its new names | Contributors | Put movement inside the block |
| Cirth no longer resets `transform` on disabled buttons, group members and the dialog's close control | Authors with a transform on those in a layer before Cirth's | Nothing; it now applies |
| Menus, popovers and the dialog panel travel on `translate` and `scale`, not `transform` | Authors with a transform or a translate on an overlay | Nothing; it now composes with the travel and holds while open |

## Open questions

1. ~~**Exits without `overlay`.**~~ Closed 2026-12-17 (maintainer asked
   whether anything can be done): nothing in CSS. Measured on a bare page
   without Cirth, Firefox 151 and WebKit 26.5 set a closed popover to
   `display: none` at once, with `display` and `overlay` transitioned with
   `allow-discrete`, without `overlay`, or with `transition-behavior` on its
   own; a dialog alike, and neither engine supports `overlay`. An exit
   there needs a script that runs the animation before it closes the
   element, which belongs to the application or to the planned add-on
   library; the stylesheet keeps the exit where the engine keeps the
   element in the top layer (Chromium) and stays correct elsewhere, where
   the panel leaves at once.
2. ~~**The lift's bottom edge.**~~ Resolved 2026-12-10: the maintainer
   dropped the lift (Decisions).
3. ~~**The press's top edge.**~~ Resolved 2026-12-11: the maintainer
   keeps the 0.5px press (Decisions).
