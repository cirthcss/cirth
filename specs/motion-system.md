# Motion system

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 4; visual target variant C |
| Status | Draft, 2026-12-06 |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes: `--cirth-transition` and `--cirth-control-press-offset` change value; overlays, controls and the segmented choice move differently; under reduced motion overlays keep a short fade; the `check:dist` motion invariant extends to new names; under reduced motion a pressed button no longer shifts; thirteen tokens are added |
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
thirteen tokens.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep one transition token | Cannot express exits shorter than entrances or a spring (design review, 2026-12-01) | Rejected |
| Semantic duration and easing tokens, one per value the patterns use | Presets tune the character (Metro: quick, no spring, no lift) in one place; a literal value would escape both the presets and `check:dist` | **Chosen** |
| Separate travel durations for menus (400ms in variant C) and dialogs (420ms) | 20ms apart on a spring; the frame sequences do not show the difference (UX review, 2026-12-06) | Rejected: one travel duration, 420ms |
| Motion classes (`.animate-*`) | Motion belongs to native states and components | Rejected |
| A script for the glider | Cirth ships no runtime | Rejected; anchor positioning as an enhancement |

API cost: thirteen tokens added. Durations: `--cirth-motion-press`,
`-state`, `-small-in`, `-small-out`, `-large-in`, `-large-out`,
`-travel`, `-glide`. Easings: `--cirth-ease-enter`,
`-exit`, `-state`, `-spring`. Distance: `--cirth-control-lift`.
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
| `--cirth-motion-small-in` / `-small-out` | 220ms / 140ms | Opacity of menus, popovers and the dialog panel |
| `--cirth-motion-large-in` / `-large-out` | 320ms / 200ms | The dialog's dim in; the dialog panel out |
| `--cirth-motion-travel` | 420ms | Travel of the dialog panel, menus and popovers |
| `--cirth-motion-glide` | 280ms | The segmented glider |
| `--cirth-ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances, the glider |
| `--cirth-ease-exit` | `cubic-bezier(0.5, 0, 0.75, 0)` | Exits |
| `--cirth-ease-state` | `cubic-bezier(0.25, 0.1, 0.25, 1)` | State changes |
| `--cirth-ease-spring` | a damped oscillation sampled into `linear()`: about 9% past the end, under 1% back | Overlay travel |
| `--cirth-control-lift` | 1px | How far a hovered button rises |
| `--cirth-control-press-offset` | 0.5px (today 1px) | How far a pressed button lands below its rest |
| `--cirth-transition` | `var(--cirth-motion-state) var(--cirth-ease-state)` | Every state transition |

The spring is a damped harmonic oscillator (damping 0.6, 10 radians per
duration) sampled at 25 points; the points are generated, not copied.

### Patterns

| Pattern | Entrance | Exit |
| --- | --- | --- |
| Dialog | dim: opacity, `large-in`; panel: from 94% scale and 24px lower, opacity `small-in`, travel `travel` on the spring | panel to 97% and 4px, `large-out`, exit easing |
| Menu, popover | from 95% and 4px towards the anchor side, opacity `small-in`, travel `travel` on the spring; the origin is the anchor side | opacity and travel `small-out`, exit easing (popovers; see the floor for menus) |
| Button | fill `state`; hover rises `--cirth-control-lift` and takes the next level (maintainer, 2026-12-05); press lands `--cirth-control-press-offset` below rest in `press`. Not `.close`, the buttons of a `.group`, dropdown row buttons or a dropdown trigger, which anchors its panel ([depth and light](depth-and-light.md), [dropdown command rows](dropdown-command-rows.md)) | release `state` |
| Focus | the ring at once; the halo `state` | the halo fades `state` |
| Fields and choice marks | fill, edge and halo `state` | same |
| Segmented | the chosen surface glides to the new option over `glide` with the entrance easing (not the spring, which would leave the track) | same |
| Table rows | hover fill `state` | same |
| Accordion | content height through `::details-content`, as today | same |

The segmented glider is one surface anchored to the checked option:
`anchor-name` on the checked label, `anchor-scope` on each group so that
several groups on a page do not share an anchor, `position-anchor` on the
track's pseudo-element, physical `left` and `right` with physical
`anchor()` values so right-to-left groups work. It applies under
`@supports (anchor-scope: all)`; elsewhere today's per-option surface
stays. Firefox 151 positions the glider but does not animate it.

### Defects fixed

- **D4.** A `details.dropdown` menu animates only on its first opening in
  Chromium. The likely cause, not yet confirmed: the list keeps its style
  while closed, so `@starting-style` does not apply again. The closed list
  gets `display: none`, so every opening starts from no style.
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

- Every movement Cirth declares (transform, translate, scale, inset,
  `left`, `right`, block size), and the hover lift and press offset
  themselves, not only their transitions, sit inside
  `@media (prefers-reduced-motion: no-preference)`. Under `reduce` a
  hovered button does not rise, a pressed one does not shift and the
  glider jumps.
- Indeterminate loops (the progress bar, the skeleton shimmer of
  [application patterns](application-patterns.md)) sit inside
  `no-preference` with a literal period, as the progress bar does today:
  under `reduce` they are static.
- Cirth's overlays (dialog, popover, menu) declare one fade inside
  `@media (prefers-reduced-motion: reduce)`: opacity over
  `--cirth-motion-state`, with `display` and `overlay` as discrete
  transitions, at a weight above the universal rule. A panel appears and
  leaves in 150ms without moving.
- The `aria-busy` spinner keeps turning, as today: a busy indicator that
  stops reads as a hang.

`check:dist` extends its invariant to the new names and to literal times.
A transition or animation outside `no-preference` may name only
`--cirth-transition`, an instant, or, inside `reduce`, the overlay fade
(opacity, `display`, `overlay`, at most `--cirth-motion-state`). A custom
property that carries a `--cirth-motion-*` value into a transition counts
as naming it. The definitions of the tokens themselves, on the theme roots
and in presets, are exempt, as `--cirth-duration-*` are today. The check
gains a negative case that must fail: a transform transition on
`--cirth-motion-travel` outside the block.

Not promised: an unlayered consumer's own transitions and animations are
not stopped, and an author's override of a motion token is not clamped
under `reduce`.

### Exits and the floor

Exits use `transition-behavior: allow-discrete` on `display` and
`overlay`. `overlay` exists only in Chromium: elsewhere a dialog or popover
leaves the top layer at once and its exit is not seen. Firefox does not
transition `display` with `allow-discrete`: exits are instant there. A
`details.dropdown` menu hides with its `details` (the user agent hides
closed content at once), so its exit is instant in every engine. Entrances
work at the floor (`@starting-style`: Chrome 117, Firefox 129, Safari
17.5).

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
| The glider animates in Chromium 149 and WebKit 26.5, not in Firefox 151 | Anchor-positioned pseudo-element, `left` sampled during the transition; observed 2026-12-04, not run since the target's last change | Three engines | Reported |
| With the spring the glider overshoots its track by 9.5px | Frames at 100 and 150ms | Target before its correction, Chromium 149 | Verified (Chromium only) |
| `linear()`, `@starting-style` at the floor; `overlay` Chromium only; `allow-discrete` on `display` partial in Firefox; `anchor-scope` Chrome 131, Firefox 147, Safari 26 | `@mdn/browser-compat-data` 8.1.12 | Compatibility data | Verified against the data |
| Several segmented groups on one page without `anchor-scope` share one anchor | Not run | None | Reported |
| The display fix for D4 restores the entrance on every opening | Not yet run | None | Reported |
| The overlay fade wins over the universal rule under `reduce` | Not built | None | Reported |
| Exits in Safari and Firefox | Not captured | None | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Variant C's motion, with a long spring travel | Maintainer, 2026-12-04 | A visible spring on large panels |
| Hover lift of 1px | Maintainer, 2026-12-05 | Part of C, despite the target moving under the pointer |
| Glider decelerating, not on the spring | Measurement | The spring left the track |
| One travel duration for menus and dialogs (420ms). Rejected: 400ms and 420ms apart | UX review and visual audit, 2026-12-06 | 20ms on a spring is not visible in the frame sequences; one token fewer |
| Reduced motion keeps the universal rule and adds back only Cirth's overlay fades. Rejected: zeroing movement only, which would let the consumer CSS the rule stops today (in an earlier layer, or on `--cirth-transition`) run again | Accessibility review, 2026-12-06 | Nothing a reader asked to stop starts moving again |
| One token per value the patterns use, except loop periods. Rejected: literal values for transitions, which presets and `check:dist` cannot reach | CSS review, 2026-12-06 | Metro removes the spring, the lift and the long travel with tokens alone; a loop's period is not a transition |

## Acceptance

- [ ] Durations and curves of every pattern read from the running animations in three engines (`tests/motion.spec.js`, new), matching variant C except the menus' travel (420ms, not 400ms).
- [ ] Under `reduce`: no movement, no lift or press shift, states at once, overlay fades of 150ms, loops static; a consumer's transition on `--cirth-transition` and one in a layer before `cirth` stop as they do today, and an unlayered one keeps running, as today (tests before and after).
- [ ] `check:dist` fails on the negative case and passes on the build.
- [ ] D4 and D5 fixed, each with a test that failed before.
- [ ] The glider in Chromium and WebKit with two groups on one page; the per-option fallback without `anchor-scope`.
- [ ] Metro and Material tune the character through the tokens; Metro sets the lift to 0.
- [ ] Foundations (motion) and Upgrading updated.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| `--cirth-transition` 200ms decelerating to 150ms state easing | Authors who override it | Override the motion tokens |
| Press offset 1px to 0.5px; hovered buttons rise 1px | Everyone, visually | Set `--cirth-control-press-offset` and `--cirth-control-lift` |
| Overlays move visibly; dialogs on a spring | Everyone | Nothing; a preset can set `--cirth-ease-spring` to `--cirth-ease-enter` |
| Overlays fade in 150ms under reduced motion instead of appearing at once; a pressed button no longer shifts there | Readers who ask for reduced motion | Nothing |
| `check:dist` rejects motion outside `no-preference` by its new names | Contributors | Put movement inside the block |

## Open questions

1. **Exits without `overlay`.** Safari and Firefox see no exit; a future
   engine release may close the gap without a change here.
