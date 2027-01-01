# Token surface cleanup, control shadow slot separation and legacy ARIA/HTML hook removal

| | |
| --- | --- |
| Issue | Round 2 Remediation, Lotto C (`A1-16`, `A3-02`, `A3-03`, `A3-04`, `A3-05`, `A3-07`; Maintainer Decisions 1 and 4, 2026-12-27) |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `47e569bfb` on `docs/recipes-page` |
| Breaking | 💥 Yes (removes 14 dead/redundant tokens, renames `--cirth-table-row-stripped-background-color`, decouples local control shadow slot onto `--cirth-control-box-shadow`, removes `label[aria-disabled="true"]` and invalid `button[rel="prev"]` in dialogs, and adds M3 outline border to Material `.secondary`) |
| Related / supersedes | Amends `specs/token-and-preset-cleanup.md`, `specs/semantic-and-editorial-cleanup.md`, `specs/base-size.md`, `specs/material-preset.md`, `specs/material-fidelity.md`, `specs/dialog-card-group-and-form-states.md`, `specs/classless-applications.md` |

Completes the pre-minor breaking cleanup of Cirth's public token surface and legacy ARIA/HTML selectors before freezing the next minor release.

## Scope and API review

Outcome: **API reduction and slot separation**. Removes 14 dead or redundant `:root` / `scheme-scope` tokens, fixes one historic token typo (`stripped` -> `striped`, guarded inside `@if $enable-classes`), replaces invalid ARIA/HTML hooks (`label[aria-disabled="true"]`, `button[rel="prev"]`) with valid native HTML selectors, and separates the local component shadow slot (`--cirth-control-box-shadow`) from the public overlay elevation token (`--cirth-box-shadow`).

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Keep all zero-reader tokens on `:root` and DTCG | Inflates `:root`, `dist/tokens/*.tokens.json` and the Token reference with dead tokens (`--cirth-border-width-0`, `--cirth-duration-normal`, `--cirth-ease-out`, `--cirth-group-box-shadow`, `--cirth-font-family-serif`, `--cirth-space-0`, marketing sizes `5xl..7xl`, hero spaces `20/24`, `line-height-none/loose`) and preserves the 16px hole between `md` (14px) and `lg` (18px). | Rejected. |
| Remove every zero-reader token indiscriminately | Would strip genuinely useful consumer scales (`--cirth-font-size-xs..4xl`, `--cirth-space-1..16`, `--cirth-radius-*`, `--cirth-line-height-tight/snug/normal/relaxed`, `--cirth-font-weight-bold`, `--cirth-display-font-size/weight`). | Rejected. |
| Keep only tokens with verified concrete consumer customization use cases; remove confirmed dead/redundant tokens and invalid ARIA/HTML hooks | Shrinks `:root` and DTCG cleanly, fixes `--cirth-box-shadow` dual-meaning collision, closes the 16px font-size gap, and eliminates invalid `label[aria-disabled="true"]` and `button[rel="prev"]`. | **Chosen.** |

## Real-usage audit of `:root` / `scheme-scope` tokens with zero core readers (`A3-02`)

Every token declared in `src/theme/` with zero non-theme core readers was audited against `src/`, `src/presets/`, `src/cirth.editorial.scss`, and `docs/src/`:

| Token(s) | Core readers | Preset / docs usage | Concrete consumer use case | Decision |
| --- | ---: | --- | --- | --- |
| `--cirth-border-width-0` | 0 | None (0px is plain CSS) | None | **Remove** |
| `--cirth-duration-normal` | 0 | 1 in `material.scss` (literal `200ms`), 1 in docs CSS | Superseded by `--cirth-motion-*` | **Remove** |
| `--cirth-ease-out` | 0 | 1 in `_reduce-motion.scss` (0ms), 2 in docs CSS | Superseded by `--cirth-ease-state` / `--cirth-ease-enter` | **Remove** |
| `--cirth-group-box-shadow` | 1 (no-op `0 0 0 0%`) | None | Dead zero shadow | **Remove** |
| `--cirth-font-family-serif` | 0 | None (not read by core, `.editorial`, or presets) | None in application core | **Remove** |
| `--cirth-space-0` | 0 | None (`0` is plain CSS) | None | **Remove** |
| `--cirth-space-20`, `--cirth-space-24` | 0 | None in app UI or recipes (`80px`/`96px` marketing margins) | None in app core | **Remove** |
| `--cirth-font-size-5xl`, `-6xl`, `-7xl` | 0 | None (`36px`/`44px`/`56px` marketing sizes; hero text uses `--cirth-display-font-size`) | None in app core | **Remove** |
| `--cirth-line-height-none`, `-loose` | 0 | None (`1` and `2` are single-character CSS literals) | None | **Remove** |
| `--cirth-accordion-close-summary-color`, `--cirth-accordion-open-summary-color` | 2 (identical `var(--cirth-ink)`) | None | Collapse into single `--cirth-accordion-summary-color` | **Consolidate (-1)** |
| `--cirth-display-font-size`, `--cirth-display-font-weight` | 0 | Tuned by `material`, `metro`, `.editorial`; read by docs hero (`home.css`) | Consumer hero/display headings that follow presets and `.editorial` | **Keep** |
| `--cirth-font-size-xs..4xl` (`lg` calibrated to `16px`) | `xs`/`md` in core; `sm` in recipes | Complete base-scaled consumer type scale (`12, 13, 14, 16, 20, 24, 28, 32px`) | Closes 16px hole; moves cleanly with `--cirth-base-size` | **Keep & fix `lg`** |
| `--cirth-space-1..16` | `1,2,3,4,6` in core; `5,8,10,12,16` in consumer layouts | Complete component-knob spacing scale (`4px..64px`) | Moves with `--cirth-component-spacing` | **Keep** |
| `--cirth-radius-none`, `-xs`, `-sm`, `-md`, `-lg`, `-xl`, `-2xl`, `-pill` | `none,sm,md,lg,pill` in core; `xs` (2px) & `xl` (12px) wired in `material.scss` | Complete consumer radius ladder (`0..16px, pill`) | Custom cards, chips, dialogs, badges | **Keep** |
| `--cirth-line-height-tight`, `-snug`, `-normal`, `-relaxed` | `snug`, `normal` in core | Compact KPI (`1.125`) through reading prose (`1.625`) | Consumer typographic tuning | **Keep** |
| `--cirth-font-weight-bold` | 0 (`strong` is `600`) | Complete consumer weight ladder (`300..700`) | Opt-in bold emphasis | **Keep** |

## Contract

### 1. Token removals, consolidation and rename (`A3-02`, `A3-04`, `A3-07`)

- Remove `--cirth-border-width-0`, `--cirth-duration-normal`, `--cirth-ease-out`, `--cirth-group-box-shadow`, `--cirth-font-family-serif`, `--cirth-space-0`, `--cirth-space-20`, `--cirth-space-24`, `--cirth-font-size-5xl`, `--cirth-font-size-6xl`, `--cirth-font-size-7xl`, `--cirth-line-height-none`, and `--cirth-line-height-loose` from `src/theme/`, `src/components/_group.scss`, `src/utilities/_reduce-motion.scss`, `src/presets/material.scss`, `docs/src/pages/tokens.md`, and `dist/tokens/*.tokens.json`.
- Calibrate `--cirth-font-size-lg` to `16px` at application density (`18px` inside `.editorial`), closing the 16px gap between `md` (`14px`) and `lg` (`18px` previously) while keeping `lg` distinct from `md` (`16px`) in editorial regions.
- Wire `material.scss` to consume `var(--cirth-radius-xs)` (`2px` checkbox) and `var(--cirth-radius-xl)` (`12px` card) directly from the radius scale.
- Collapse `--cirth-accordion-close-summary-color` and `--cirth-accordion-open-summary-color` into `--cirth-accordion-summary-color: var(--cirth-ink)` (keeping `--cirth-accordion-active-summary-color: var(--cirth-primary-active)`).
- Replace `var(--cirth-ins-color)` and `var(--cirth-del-color)` in `src/forms/_basics.scss` validation helper text with `var(--cirth-success-text)` and `var(--cirth-error-text)`, keeping `--cirth-ins-color` and `--cirth-del-color` strictly for `<ins>` and `<del>` elements.
- Rename `--cirth-table-row-stripped-background-color` to `--cirth-table-row-striped-background-color` and guard its declaration and print reset inside `@if $enable-classes` so it never leaks into `dist/cirth.classless.css`.

### 2. Local control shadow slot separation (`A3-03`)

- `--cirth-box-shadow` stays a pure public overlay/floating elevation token (`var(--cirth-rim), var(--cirth-elevation-3)` on `scheme-scope`, consumed by `--cirth-popover-box-shadow` and `.sr-only-focusable:focus`, overridden by `material` and `metro`).
- Buttons, form fields, modal close icons, pagination buttons and popover menu items write their component-local shadow to the dedicated slot `--cirth-control-box-shadow` (never declared on `:root`, documented as `slot` in `docs/src/pages/tokens.md`), so setting or inheriting `--cirth-box-shadow` never collides with control resting/hover/pressed/focus shadows.

### 3. Legacy ARIA and invalid HTML hook removal (`A3-05`)

- Remove `label[aria-disabled="true"]` from `src/forms/_basics.scss` (`aria-disabled` is invalid on `<label>`; disabled label appearance now derives automatically from the control via `label:has(:is(input, select, textarea):is(:disabled, [aria-disabled="true"]))` and `label:has(+ :is(input, select, textarea):is(:disabled, [aria-disabled="true"]))`).
- Remove invalid `button[rel="prev"]` styling from `src/components/_modal.scss` and `src/content/_button.scss` (`rel` is not a valid attribute on `<button>`).
- For classless dialog close icons (and valid HTML in all builds), `$close-selector` matches `button:empty:where(:is([command="close"], [command="request-close"])), a[rel="prev"]` (plus `.close` in class-enabled builds). An empty `<button type="button" command="close" aria-label="Close"></button>` (with no whitespace or child nodes between the tags, because CSS `:empty` does not match whitespace text nodes) inside a dialog header receives the close-icon presentation with valid HTML and zero classes. Direct header layout uses `> :is(#{$close-selector})` so the child combinator applies to every branch.
- Extend `G-05` (`scripts/check-specs-index.js`) to forbid all newly removed tokens, `label[aria-disabled="true"]`, and `button[rel="prev"]` in active docs pages outside `docs/src/pages/upgrading.md`.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| 46 theme-declared tokens have 0 non-theme core readers; 13 have zero consumer value | Audited via Node AST/regex scan over `src/`, `src/presets/`, `docs/src/` | `47e569bfb` | Verified |
| `--cirth-box-shadow` is both a root elevation token and overwritten locally in `_button.scss`, `_basics.scss`, `_modal.scss`, `_pagination.scss`, `_popover.scss` | Grepped `--cirth-box-shadow` across `src/` | `47e569bfb` | Verified |
| `src/forms/_basics.scss:930-950` reads `--cirth-ins-color` and `--cirth-del-color` for form helper text | Inspected `src/forms/_basics.scss` | `47e569bfb` | Verified |
| `src/forms/_basics.scss:452,462` styles `label[aria-disabled="true"]` and `_modal.scss:171` styles `button[rel="prev"]` | Inspected `src/forms/_basics.scss` and `src/components/_modal.scss` | `47e569bfb` | Verified |
| Final Lotto C implementation passes all 10 guardrails, 252/252 DTCG tokens across 3 engines, package/consumer smoke, docs build (169 pages), `check:a11y`, 3-engine Playwright suites (`remediation-r2-c`, `presets`, `base-size`, `modal`, `classless-applications`, `prefers-contrast`), and all 4 read-only reviewers | `lint`, `build`, `check:dist`, `check:prefix`, `check:tokens`, `check:package`, `check:consumer`, `check:tooling`, `docs:build`, `check:a11y`, 3-engine Playwright | `dist/cirth.min.css` SHA `cd4ff96e…92e8`, Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2, 2026-12-31 | Verified |

## Migration

Consumer migration table and replacements live in
[`docs/src/pages/upgrading.md#token-surface-cleanup-material-accessibility-and-legacy-hooks`](../docs/src/pages/upgrading.md#token-surface-cleanup-material-accessibility-and-legacy-hooks).

## Open questions

None.

## Acceptance

- [x] The scope outcome reduces API surface and removes invalid ARIA/HTML hooks; every remaining `:root` token has a verified concrete consumer customization use case.
- [x] Class-only tokens (including `--cirth-table-row-striped-background-color`) remain guarded behind `@if $enable-classes` with `G-01` green.
- [x] `@media print`, Shadow DOM `:host`, and scoped `[data-theme]` subtrees flatten and remain legible.
- [x] `forced-colors: active` and `any-pointer: coarse` (44px target floor) remain verified.
- [x] This spec is indexed in `specs/README.md` and `G-05` blocks removed tokens/hooks from active docs.
- [x] `npm run lint`, `build`, `check:dist`, `check:tokens`, `check:package`, `check:consumer`, `check:tooling`, `docs:build`, `check:a11y`, and 3-engine Playwright suites (including `tests/remediation-r2-c.spec.js`) pass.
- [x] `docs/src/pages/upgrading.md`, `docs/src/pages/tokens.md`, `docs/src/pages/presets.md`, `docs/src/pages/components/modal.md`, and `docs/src/_data/foundations.js` are updated.
