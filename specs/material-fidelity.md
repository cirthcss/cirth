# Material preset fidelity

| | |
| --- | --- |
| Issue | Maintainer decisions of 2026-12-20 and 2026-12-23 |
| Status | Implemented in the working tree, 2026-12-24 (uncommitted; verified across three engines and `check:a11y`) |
| Baseline | `f5644bf05` on `docs/recipes-page`, `dist/cirth.min.css` `9808b6bc…ae36267`, `dist/presets/material.min.css` `6b1ce5cb…835b3381` |
| Breaking | 💥 Yes, for consumers of `@cirthcss/cirth/presets/material` (button radius, neutral button fill, dialog shape and padding, and stacked-navigation active fill change visually). Core default theme visual output stays unchanged; new core tokens are additive |
| Related / supersedes | Builds on [material preset](material-preset.md) and [application presets](application-presets.md); proposes scoped amendments to [radius relations](radius-relations.md) and [control emphasis](control-emphasis.md) where noted |

This spec defines a dedicated fidelity pass for the `material` preset
(`src/presets/material.scss`) and evaluates the small set of general core
tokens needed to carry shapes, neutral buttons, dialogs and active
navigation entries cleanly across all themes. Core default rendering stays
unchanged; every added core token must improve general customization or
cross-theme behavior, not `material` alone.

## Scope and API review

Outcome: **Justified core extension** (a bounded set of customization
tokens with default values equal to today's behavior) combined with
preset-only token overrides in `src/presets/material.scss` (preserving the
preset invariant in `scripts/check-dist.js`: custom properties only, in
`@layer cirth`).

Two structural gaps affect every theme and consumer today, verified by
reading `src/`:

1. **Neutral buttons have hardcoded fills and borders (`src/content/_button.scss:230-255`).**
   Primary (`--cirth-primary-surface`, `-surface-active`, `-on-surface`),
   contrast (`--cirth-contrast-surface`, `-on-surface`) and danger
   (`--cirth-danger-on-surface`) expose surface and label tokens; the
   neutral button (`.secondary`, `[type="reset"]`, close commands,
   `::file-selector-button`) hardcodes `light-dark(var(--cirth-surface-raised), ...)`
   and `border-color: transparent` twice (classes and classless builds).
   Because of that, `material` had to approximate neutral buttons with a
   faint box-shadow ring instead of a tonal surface, and `metro` (which
   zeroes button shadows) leaves neutral buttons invisible against raised
   cards in light mode.
2. **Button shape, dialog framing and active stacked-navigation fill are
   locked to shared or hardcoded rules (`src/theme/_styles.scss`,
   `src/components/_modal.scss`, `src/components/_nav.scss`).** Consumers
   who want pill buttons beside rounded fields, larger dialog corners and
   insets without changing cards, or a tinted active sidebar link must
   currently override multi-selector component rules outside Cirth's token
   system.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep existing tokens only (`application-presets.md`, 2026-12-20) | Leaves neutral buttons uncustomizable across themes (and boxless on cards in `metro` light), keeps `material` buttons at 8px instead of pill, dialogs at 12px / 16px, and active sidebar items without a tonal fill | Rejected for the four general token roles below; retained for preset-only chrome |
| Add preset-specific CSS rules to `src/presets/material.scss` | Breaks the `check:dist` invariant that presets contain only custom properties and would duplicate component selectors | Rejected |
| Add general core tokens defaulting to today's exact values, then override them in `material` (and `metro`) | Zero visual change in the default theme; improves customization for every consumer and fixes cross-theme neutral-button parity | **Proposed**, subject to open questions |
| Add tokens for field-specific height (`56px`), floating labels, ripples, or dynamic runtime palettes | Floating labels and ripples require markup/runtime behavior; a separate 56px field height diverges from dense application tables and toolbars and has narrow cross-theme demand | **Out of scope** (keep recorded as preset limits) |

### Candidate core tokens evaluated

Each candidate is evaluated against general customization value, cross-theme
benefit, compatibility, DTCG token export, test and documentation cost:

| Candidate token(s) | Default value (core unchanged) | Cross-theme / user benefit | Cost and invariants |
| --- | --- | --- | --- |
| `--cirth-button-secondary-background-color`, `--cirth-button-secondary-hover-background-color`, `--cirth-button-secondary-border-color`, `--cirth-button-secondary-color` | Current neutral-button fill (`var(--cirth-surface-raised)` in light, `oklch(from var(--cirth-surface-raised) calc(l + 0.06) c h)` in dark), 6% ink hover mix, `var(--cirth-form-element-border-color)` (amended from `transparent` in `A1-29`, 2026-12-26), `var(--cirth-ink-strong)` | Completes the button token family (beside `--cirth-button-box-shadow` and `--cirth-button-border-radius`) without disturbing `--cirth-secondary-surface` (the 9% translucent ink wash used by checkbox/radio hover and `.sort` table headings); enables tonal neutral buttons in `material`, bordered neutral buttons on flat cards in `metro`, and custom secondary themes for any app | 4 scheme-root tokens in `_light.scss` / `_dark.scss`; removes duplicated hardcoded colour math in `_button.scss` and aligns `input[type="file"]::file-selector-button`; neutral buttons in `.group` keep their joint border override |
| `--cirth-button-border-radius` | `var(--cirth-border-radius)` | Lets any consumer choose pill or sharp buttons independently of text inputs and cards without overriding 7 button selectors; zeroing `--cirth-border-radius` still zeroes buttons | 1 token in `_styles.scss`; requires checking joined `.group` inner corners (`0`), optical side padding when pill-shaped, and scoping the `radius-relations.md` container-vs-control test to `--cirth-border-radius` (fields) rather than pill buttons |
| `--cirth-modal-border-radius`, `--cirth-modal-padding` | `var(--cirth-card-border-radius)`, `var(--cirth-space-4)` | Lets any consumer give dialogs distinct framing (rounder corners, roomier insets) without enlarging every card on the page; `dialog > section.card / article` already rebinds `--cirth-card-background-color` and `--cirth-card-box-shadow` | 2 tokens in `_styles.scss`, rebound inside `dialog > #{$card-selector}` in `_modal.scss`; bands (`header`/`footer`) keep concentric `$band-radius` derived from the dialog's card radius; D8 close-button alignment must still hold |
| `--cirth-nav-current-background-color`, `--cirth-nav-current-color`, `--cirth-nav-current-border-radius` | `transparent`, `var(--cirth-primary-text)`, `var(--cirth-border-radius)` | Lets any consumer tint or shape the active entry of stacked navigation (`aside nav`, `details nav`) while keeping the accessible `::after` edge bar in forced colours | 3 tokens in `_styles.scss` / `_nav.scss`; must verify 4.5:1 label contrast on the active fill and keep `forced-colors: active` drawing the `CanvasText` bar clearly |
| `--cirth-focus-halo-width`, `--cirth-button-outline-border-color`, `--cirth-choice-border-width`, `--cirth-badge-border-radius`, `--cirth-popover-border-radius`, `--cirth-modal-sectioning-background-color` (amended 2026-12-25) | `0.375rem`, unset (primary text/active fallback), unset (form-element border width fallback), unset (`--cirth-radius-pill` fallback), unset (`--cirth-card-border-radius` fallback), unset (derived light/dark band fallback) | Lets any theme disable outer focus halos, frame outlined buttons neutrally, thicken choice marks independently of text fields, set chip/square badges and menu corners, or make dialog bands seamless while keeping opaque `--cirth-surface` | Optional `var()` hooks plus 1 root token (`--cirth-focus-halo-width`); zero visual change in default theme; `select::picker` option hover decoupled onto `--cirth-secondary-surface` |
| `--cirth-switch-border-width`, `-border-color`, `-border-radius`, `-thumb-border-radius`, `-unchecked-color`, `--cirth-range-thumb-width`, `-thumb-border-radius`, `--cirth-segmented-border-color`, `-border-radius`, `-divider-color`, `-background-color`, `-selected-inset`, `-selected-background-color`, `-selected-color`, `-selected-border-color`, `-selected-box-shadow` (amended 2026-12-25) | Unset on `:root` (components fall back to existing core geometry, surface and edge tokens; `--cirth-segmented-divider-color` has no fallback so default middle segments keep `0px` inline borders even under `forced-colors: active`) | Enables hollow or square switches, rectangular slider bars, and flat, divided-pill or square segmented controls across both `material` and `metro` and custom themes without adding preset selectors | Optional `var()` hooks in `_checkbox-radio-switch.scss`, `_input-range.scss` and `_segmented.scss`; reset in `_print.scss`; documented in `docs/src/pages/tokens.md`; zero visual change in default theme |

## Contract

### Fidelity and accessibility precedence (maintainer decision, 2026-12-27)

Cirth follows Material 3 to roughly 95% visual fidelity, and fixing any
WCAG 2.2 AA accessibility or contrast defect always takes precedence over
literal M3 token values. Where a literal M3 surface, border or token fails
WCAG 2.2 AA contrast (`>= 4.5:1` for text, `>= 3:1` for UI components and
states), `prefers-contrast: more`, `forced-colors: active`, or valid token
composition (no `initial` IACVT traps on public tokens), the preset adapts
that token to satisfy accessibility first.

Once approved and implemented:

### Core token layer (default theme visually identical)

- Neutral buttons (`.secondary`, `[type="reset"]`, close commands,
  `::file-selector-button`) read `--cirth-button-secondary-background-color`,
  `--cirth-button-secondary-hover-background-color`,
  `--cirth-button-secondary-border-color` and
  `--cirth-button-secondary-color` in both classes and classless builds.
  Inside `.group` / `[role="group"]`, joined borders keep their existing
  joint rule. `--cirth-secondary-surface` and
  `--cirth-secondary-surface-active` in `src/theme/_dual.scss` remain
  untouched as the translucent hover wash for checkboxes, radios and
  `.sort` headings.
- Buttons (`button`, `[type="submit"]`, `[type="button"]`,
  `[type="reset"]`, `::file-selector-button`, `a.button`, `[role="button"]`)
  read `--cirth-button-border-radius` (default `var(--cirth-border-radius)`).
  Joined group members share `--cirth-border-radius` on outer ends and
  keep inner corners squared (`0px`), matching the fields beside them and
  the group's focus outline.
- Dialog panels (`dialog > section.card`, `dialog > article`) apply
  `border-radius: var(--cirth-modal-border-radius)` and
  `padding: var(--cirth-modal-padding)` directly (with concentric band
  radii and compact inner band margins) without rebinding
  `--cirth-card-border-radius` or `--cirth-block-spacing-*`, so nested
  cards, `<pre>`, popovers and select pickers inside a dialog keep their
  own card geometry.
- Stacked navigation current entries (`[aria-current]:not([aria-current="false"])`)
  read `--cirth-nav-current-background-color` (root/theme token),
  `--cirth-nav-current-color` (scheme-root token so `[data-theme]` subtrees
  re-resolve), `--cirth-nav-current-border-radius` and
  `--cirth-nav-current-bar-width` (default `0.1875rem` in core; `0px` with
  `px` unit in `material` so `calc()` focus offsets stay valid). Under `forced-colors: active` and
  `prefers-contrast: more` (in `material`), the `3px` bar and standard
  control radius return so focus rings never intrude into glyphs.
  `@media print` resets `--cirth-nav-current-*` and
  `--cirth-button-secondary-*` onto print ink and transparent surfaces.

### Material preset (`src/presets/material.scss`)

Using only the core tokens above and existing tokens, `material` sets:

- **Button shape:** `--cirth-button-border-radius: var(--cirth-radius-pill)`
  (with optical horizontal padding reviewed so pill labels do not crowd the
  curved ends). Fields keep a crisp smaller corner (`--cirth-border-radius`:
  either `var(--cirth-radius-sm)` 4px with explicit `--cirth-card-border-radius: 0.75rem`
  12px, or kept at `var(--cirth-radius-lg)` 8px; see Open question 1).
- **Outlined fields and primary slider (amended 2026-12-24, 2026-12-25 and
  2026-12-27, maintainer):** fields set
  `--cirth-form-element-background-color: transparent` (amended from `initial`
  on 2026-12-27 to avoid IACVT in consumers while letting every host surface
  show through inside cards, popovers and dialogs) with
  `--cirth-form-element-box-shadow: 0 0 0 transparent` and take the primary
  accent as their focus ring
  (`--cirth-form-element-focus-color: var(--cirth-primary)`). `[type="range"]`
  uses the primary handle (`--cirth-range-thumb-color: var(--cirth-primary)`)
  with `--cirth-range-thumb-border-color: transparent` (amended from `initial`
  on 2026-12-27; `src/forms/_input-range.scss` resolves transparent thumb
  borders against the host element's local `--cirth-surface` via
  `functions.over-surface()`) on the tinted track (`light-dark(#e8def8, #4a4458)`)
  framed by `--cirth-range-active-border-color: var(--cirth-form-element-border-color)`
  (>= 3:1 extent contrast). Filled text fields (top-only corners, bottom-only
  indicator bar and internal floating labels) stay recorded as limits outside
  token-only presets.
- **Deep `material` component pass (amended 2026-12-25, maintainer):**
  uses the general core customization tokens above (default theme visually
  identical) to tune every `material` component:
  - `--cirth-focus-halo-width: 0px` removes the translucent outer focus halo,
    leaving a crisp `3px` outline ring.
  - Layered opaque container tones: cards on `light-dark(#f7f2fa, #1d1b20)`
    with seamless opaque bands (`--cirth-card-sectioning-background-color:
    var(--cirth-card-background-color)`); menus and popovers on
    `light-dark(#f3edf7, #211f26)` with `4px` corners
    (`--cirth-popover-border-radius: var(--cirth-radius-sm)`); dialogs on
    `light-dark(#ece6f0, #2b2930)` with seamless bands
    (`--cirth-modal-sectioning-background-color:
    var(--cirth-modal-background-color)`). `select::picker` option hover
    reads `--cirth-secondary-surface` so seamless card bands keep picker
    hover visible.
  - **Tonal neutral buttons with M3 outline border (amended 2026-12-31,
    accessibility precedence):** `--cirth-button-secondary-background-color`
    keeps M3's tonal fill (`light-dark(#e8def8, #4a4458)`) while
    `--cirth-button-secondary-border-color` uses M3's `outline` token
    (`var(--cirth-form-element-border-color)`, `#79747e` / `#938f99`) so
    neutral buttons keep >= 3:1 edge separation on light (`#ece6f0`, 3.70:1)
    and dark (`#2b2930`, 4.41:1) dialog panels instead of collapsing to 1.06:1.
  - **Increased contrast muted text (amended 2026-12-31):** under
    `prefers-contrast: more`, `--cirth-muted-color` aligns to
    `light-dark(#322f37, #e6e0e9)` so muted captions, help text and table
    column heads hold >= 10:1 AAA contrast on canvas, cards and dialogs.
  - Outlined primary buttons read `--cirth-button-outline-border-color:
    var(--cirth-form-element-border-color)` (neutral outline stroke with
    primary violet label).
  - Unchecked checkboxes and radios use `--cirth-choice-border-width:
    var(--cirth-border-width-2)` (`2px`) while text fields keep `1px`.
  - Switches use hollow unchecked geometry: `--cirth-switch-background-color:
    light-dark(#e6e0e9, #36343b)`, `--cirth-switch-border-color:
    var(--cirth-form-element-border-color)`, `--cirth-switch-border-width:
    var(--cirth-border-width-2)`, `--cirth-switch-unchecked-color:
    var(--cirth-form-element-border-color)`,
    `--cirth-switch-checked-background-color: var(--cirth-primary)` (`#b69df8`
    in dark `prefers-contrast: more` so `On` stays distinct from hollow `Off`),
    and zero thumb shadow.
  - Segmented controls use divided pill geometry:
    `--cirth-segmented-border-radius: var(--cirth-radius-pill)`,
    `--cirth-segmented-selected-inset: 0px`,
    `--cirth-segmented-background-color: transparent`,
    `--cirth-segmented-border-color: var(--cirth-form-element-border-color)`,
    `--cirth-segmented-divider-color: var(--cirth-form-element-border-color)`,
    `--cirth-segmented-selected-background-color: light-dark(#e8def8, #4a4458)`,
    `--cirth-segmented-selected-color: light-dark(#1d192b, #e8def8)`,
    `--cirth-segmented-selected-border-color: var(--cirth-primary)` (holding
    >= 3:1 state boundary contrast on canvas, card and dialog),
    `--cirth-segmented-selected-box-shadow: 0 0 0 transparent`. Stacked
    vertical columns cap their end radii at `--cirth-card-border-radius` (`12px`).
  - Linear `<progress>` (and `<meter>`) set `--cirth-progress-background-color:
    light-dark(#e8def8, #4a4458)`, `--cirth-progress-border-color:
    var(--cirth-form-element-border-color)` (holding >= 3:1 extent contrast,
    with `CanvasText` forced in `forced-colors: active` and print border reset
    in `_print.scss`) and `--cirth-progress-color: var(--cirth-primary)`.
  - Badges use `--cirth-badge-border-radius: var(--cirth-radius-lg)` (`8px`
    corners) and table rows use `--cirth-table-row-height: metrics.text(40px)`
    matching `material`'s `40px` control density.
- **Tonal neutral buttons:** `--cirth-button-secondary-background-color: light-dark(#e8def8, #4a4458)`,
  `--cirth-button-secondary-color: light-dark(#1d192b, #e8def8)`,
  `--cirth-button-secondary-hover-background-color` as an 8% label-colour state layer mix
  over the tonal surface, and `--cirth-button-box-shadow: 0 0 0 transparent`
  at rest (the tonal fill now distinguishes neutral buttons on both canvas
  and cards without needing a resting ring; hover stays level 1).
- **Dialog framing:** `--cirth-modal-border-radius: 1.75rem` (28px) and
  `--cirth-modal-padding: var(--cirth-space-6)` (24px).
- **Active stacked navigation:** `--cirth-nav-link-spacing-horizontal: var(--cirth-space-3)`
  (12px, giving pill breathing room on one text axis),
  `--cirth-nav-current-background-color: light-dark(#e8def8, #4a4458)`,
  `--cirth-nav-current-color: light-dark(#1d192b, #e8def8)`,
  `--cirth-nav-current-border-radius: var(--cirth-radius-pill)` (shared by
  hovered and active stacked entries),
  `--cirth-nav-current-bar-width: 0px` and `--cirth-nav-rail-width: 0px` on
  screen (hiding both the active side bar and nested list guide rails; the
  `0.1875rem` bar and `--cirth-border-radius` return under
  `prefers-contrast: more` and `forced-colors: active`).
- **Increased contrast (`prefers-contrast: more`):** every added tonal
  surface and label restates high-contrast values holding ≥ 7:1 text
  contrast and ≥ 3:1 control boundary contrast in both schemes. **Amended
  2026-12-26** (`A1-04`, `A1-19`, `A1-29`): `prefers-contrast: more` also
  restates opaque `--cirth-secondary-underline`; primary badges cap light
  text luminance at 0.1 so they hold ≥ 4.5:1 on Material Light dialogs and
  recessed surfaces; and `scheme-roots` covers `:host([data-theme]) .cirth`
  so `material` tokens win inside Shadow DOM.
- **Confirmed baseline values kept:** `#410e0b` dark danger label (confirmed
  by maintainer, 2026-12-23), 40px mouse controls (44px coarse),
  28/22/16/14/14px heading ladder, 2px checkbox corner, outlined cards,
  dark popover border, emphasized motion curves and zero press offset.

### What this spec does not promise

- **56px tall text fields, floating labels, ink ripples or runtime dynamic
  palettes.** These require component markup, JavaScript or diverging field
  density that breaks compact form/table alignment.
- **Oversized 52x32px switch tracks with internal icons.** Switches keep
  Cirth's compact inline track size while adopting hollow `2px` unchecked
  geometry and primary/on-primary checked state.
- **Re-baking embedded form data-URI icons** for `material` neutrals (still
  an open cost trade-off recorded in `specs/material-preset.md`).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Neutral button fill and transparent border are hardcoded in `_button.scss` (not tokenized) | Lines 230–255 (classes) and classless branch in `src/content/_button.scss` | Source at `f5644bf05` | Verified by reading |
| Neutral buttons can reuse `--cirth-secondary-surface` / `-surface-active` / `-on-surface` directly | Those names are already declared in `src/theme/_dual.scss:85-89` as the 9%/14% translucent ink wash used by checkbox/radio hover and `.sort` table headings; overriding them in `_dark.scss` broke `check:tokens` across three engines | `npm run check:tokens`, 2026-12-24 | Invalid; neutral button tokens use `--cirth-button-secondary-*` instead |
| `dialog > section.card / article` already rebinds card background and shadow tokens, but not radius or padding | Lines 47–96 in `src/components/_modal.scss` | Source at `f5644bf05` | Verified by reading |
| `material` currently uses a resting light-mode ring (`rgb(29 27 32 / 12%)`) on `--cirth-button-box-shadow` solely so neutral buttons read as boxes on cards | `src/presets/material.scss:189-191` and `specs/application-presets.md` | Source at `f5644bf05` | Verified by reading |
| `material` `#410e0b` dark danger label holds 5.57:1 pressed and ≥ 8.65:1 under `prefers-contrast: more` | Verified across Chromium 149, Firefox 151, WebKit 26.5 in `specs/application-presets.md` | `dist/presets/material.min.css` `6b1ce5cb…835b3381` | Verified |
| Proposed tonal neutral button `#1d192b` on `#e8def8` (light) and `#e8def8` on `#4a4458` (dark) hold ≥ 4.5:1 at rest, hover and pressed | `tests/presets.spec.js` pixel-painted contrast checks across rest, hover, pressed and `prefers-contrast: more` (`#383244` dark) | `dist/presets/material.min.css` `5999ab99…3490bbdffb13`, Chromium 149, Firefox 151, WebKit 26.5, 2026-12-24 | Verified |
| Pill buttons (`--cirth-button-border-radius: var(--cirth-radius-pill)`) keep adequate label clearance and clean joined `.group` corners | `tests/presets.spec.js`, `tests/radius-relations.spec.js`, `tests/nested-radii.spec.js` and captures `tmp/captures/2026-12-24/material-fidelity/` (`overflow=0` at 390px touch and 320px) | Same artifact, three engines, 2026-12-24 | Verified |
| Full check suite, `check:a11y`, three-engine targeted suites and review fixes (modal isolation, headerless close, `[data-theme]` nav, print reset, `prefers-contrast: more` 3px nav bar) | `lint`, `build`, `check:dist`, `check:tokens` (254/255 tokens, 735 colour comparisons within ΔOklab 0.002), `check:prefix`, `check:package`, `check:consumer`, `docs:build` (169 pages), `check:tooling`, `check:a11y` (0 violations), full `check:behavior` (4414 passed; remaining 24 fixed and re-verified green in three engines) | `dist/cirth.min.css` `5ef3dff0…7343dca`, `dist/presets/material.min.css` `5999ab99…bbdffb13`, isolated copy, 2026-12-24 | Verified |
| Deep `material` component pass and CSS/a11y/UX review fixes (`--cirth-form-element-background-color: initial`, `--cirth-range-thumb-border-color: initial`, primary segmented selection stroke >= 3:1, framed range/progress tracks, `#b69df8` dark high-contrast checked switch, `12px` stacked segmented cap, `forced-colors` progress/meter borders) | `lint`, `build`, `check:dist`, `check:tokens` (258/259 tokens, 741 colour comparisons within ΔOklab 0.002), `check:prefix`, `check:package`, `check:consumer`, `check:tooling`, `docs:build` (169 pages), 15 targeted three-engine Playwright suites (880+ passed, 0 failed) and captures in `tmp/captures/2026-12-25/deep-presets/` | `dist/cirth.min.css` `d98690f7…ca09f5`, `dist/presets/material.min.css` `890c7fae…e136d`, Chromium 149, Firefox 151, WebKit 26.5, 2026-12-25 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Dedicated fidelity spec for `material` separate from `metro` | Maintainer, 2026-12-23 | Each preset has distinct visual and structural gaps |
| Evaluate new core tokens only when they improve general customization or cross-theme behavior | Maintainer, 2026-12-23 | Keeps core API coherent instead of adding one-preset hooks |
| Confirm `#410e0b` as `material` dark danger label | Maintainer, 2026-12-23 | Holds ≥ 4.5:1 pressed across all three engines |
| Keep external official design-language links in `docs/src/pages/presets.md`, separate from specs and source | Maintainer, 2026-12-23 | Preserves clean Cirth-only specs while giving preset users reference context |
| Approve all four general core token groups (secondary button surface/hover/border/label, button radius, modal radius/padding, stacked-nav current background/color/radius/bar-width) | Maintainer, 2026-12-24 | Improves general customization across all themes while leaving the default theme visually unchanged |
| In `material`: 4px fields (`--cirth-border-radius: var(--cirth-radius-sm)`), 12px cards (`--cirth-card-border-radius: 0.75rem`), pill buttons (`--cirth-button-border-radius: var(--cirth-radius-pill)`) with derived optical pill side padding, 28px/24px dialogs, and `--cirth-nav-current-bar-width: 0px` on screen (3px `CanvasText` preserved in forced colours; 3px bar also restored in `prefers-contrast: more`) | Maintainer, 2026-12-24 (refined after CSS/a11y/UX review) | Balances sharper outlined fields against rounded pill buttons and cards without a bar cutting into a pill nav item, while keeping ≥ 3:1 state cues in high contrast and forced colours |
| Apply modal radius/padding directly to `dialog > #{$card-selector}` instead of rebinding `--cirth-card-border-radius`; keep header-to-body gap at 28px; move `padding: 0` and non-clipping `margin-top` to general `.close` | CSS, a11y and UX review, 2026-12-24 | Prevents 28px/24px leaking into nested cards/`<pre>`/`select::picker`, avoids hollow 42px dialog header gap, and fixes headerless dialog close-button clipping |
| Move `--cirth-nav-current-color` into `_light.scss`/`_dark.scss` (scheme-root) and `--cirth-nav-current-background-color` into `theme-roots`; reset both and `--cirth-button-secondary-*` in `_print.scss`; set `--cirth-radius-none: 0px` and `--cirth-border-width-0: 0px` | CSS review, 2026-12-24 | Keeps `[data-theme]` subtrees, print output and `calc()` length expressions valid across every theme |
| Keep core `.group` neutral-button border (`--cirth-form-element-border-color`) in `material` | UX review, 2026-12-24 | Preserves single-border parity with fields in `[ input | Reset ]` groups as an accepted core trade-off |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; every added core token has documented cross-theme/user customization value and leaves the default theme visually identical (`tests/nested-radii.spec.js`, `tests/docs-stack.spec.js`, `tests/radius-relations.spec.js`, `tests/surface-derivation.spec.js`).
- [x] All candidate tokens approved by the maintainer pass `check:dist`, `check:tokens`, `check:prefix`, `check:exclusion`, `check:package`, `check:consumer` and `check:tooling` (2026-12-24).
- [x] `material` contrast verified ≥ 4.5:1 at rest, hover, focus and pressed (and ≥ 7:1 under `prefers-contrast: more`) on primary, secondary tonal, danger, outline and active stacked-nav entries in light and dark across Chromium, Firefox and WebKit (`tests/presets.spec.js`, `check:a11y`, 2026-12-24).
- [x] Pill buttons verified in standalone controls, `.actions`, `.group`, `[role="search"]`, table control cells and 320px wrap (`overflow=0`); dialog close-button alignment (D8), headerless close and focus ring verified at 28px radius and 24px padding (`tests/presets.spec.js`, `tests/modal.spec.js`, `tmp/captures/2026-12-24/material-fidelity/`, 2026-12-24).
- [x] Before/after captures generated in `tmp/captures/2026-12-24/material-fidelity/` (1440px, 390px touch, 320px, light, dark, `prefers-contrast: more` light/dark, emulated `forced-colors: active`, `:focus-visible`, editorial layer) and reviewed by CSS, a11y and UX reviewers (2026-12-24; all findings resolved).
- [x] `specs/material-preset.md`, `specs/radius-relations.md`, `docs/src/pages/presets.md`, `docs/src/pages/tokens.md` and `docs/src/pages/upgrading.md` updated (2026-12-24).

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Neutral button colour tokens (`--cirth-button-secondary-background-color`, `-hover-background-color`, `-border-color`, `-color`), `--cirth-button-border-radius`, `--cirth-modal-border-radius`, `--cirth-modal-padding` and stacked-nav current tokens added | Core default users | Nothing: defaults reproduce the current appearance |
| `material` switches buttons to pill ends, neutral buttons to a tonal fill, dialogs to 28px corners and 24px padding, and stacked-nav active entries to a tonal pill | `material` users | Nothing; override the individual tokens after `material` to keep earlier values |

## Open questions

1. ~~**Field corner radius in `material` when buttons become pills.**~~
   Closed 2026-12-24 (maintainer): `4px` fields (`--cirth-radius-sm`),
   `12px` cards (`0.75rem`), and pill buttons (`--cirth-radius-pill`).
2. ~~**Stacked navigation edge bar when a tonal active fill is set.**~~
   Closed 2026-12-24 (maintainer): add `--cirth-nav-current-bar-width`
   (default `0.1875rem`), set to `0` on screen in `material`, while
   `@media (forced-colors: active)` always restores the `3px` `CanvasText`
   bar.
3. ~~**Token approval.**~~ Closed 2026-12-24 (maintainer): all four
   general core token groups approved.
