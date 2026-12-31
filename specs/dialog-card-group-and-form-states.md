# Dialog header flex, form-wrapped bands, group refinements and form invalid/inert states

| | |
| --- | --- |
| Issue | Round 2 Remediation, Sub-lotto B.1 (Maintainer Decisions 2, 3 and 6, 2026-12-27) |
| Status | Branch implementation (`docs/recipes-page`, unreleased) |
| Baseline | `2236d516b` on `docs/recipes-page` |
| Breaking | No (preserves legacy `.close` before title via flex `order: 1`, adds native form-wrapper and `a[href]` support, replaces `filter: grayscale(1)` with a token swap without stacking context) |
| Related / supersedes | Amends `specs/dialog-non-modal-and-scroll.md`, `specs/dialog-footer-actions.md`, `specs/group-addons.md`, `specs/density-and-metrics.md`, `specs/card-collections-and-page-intro.md` |

Updates four structural composition and form-state contracts across all four main builds (`cirth`, `classless`, `scoped`, `classless.scoped`):

1. Migrates `<dialog>` headers to a flex layout so `<button class="close">` can sit after the title in DOM and screen-reader order without `float: right` or hardcoded heading metrics, while keeping legacy `.close`-first markup aligned at the inline end.
2. Adds native styling for a `<form>` wrapping `<header>` and `<footer>` bands inside `<dialog>` (including `<dialog><form method="dialog">`) and inside `.card` / `<article>`, adds plain `a[href]` to dialog footer commands, and raises dialog `scroll-padding-block` and the sticky viewport threshold for WCAG 2.4.11.
3. Refines `.group` / `[role="group"]` for `select` width alongside text inputs, invalid border `z-index`, direct-child `>` combinators, adjacent filled-button split dividers, `.ghost` borders and narrow-viewport wrapping.
4. Replaces `filter: grayscale(1)` on `form:has(:user-invalid)` with a token swap restricted to explicit `[type="submit"]` (zero stacking context, `>= 4.5:1` contrast), adds `aria-disabled="true"` styling on form fields and labels plus adjacent `label:has(+ :disabled)` support, and scopes a light inactive cue to `fieldset[inert]` and `form[inert]` without dimming global `[inert]`.

## Scope and API review

Outcome: **Native default** and **Existing primitive** refinement. Zero new public classes or tokens are introduced.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | Covers `<header><h2>...</h2><button class="close">`, `<dialog><form method="dialog">`, `.card > form:only-child > :is(header, footer)`, `a[href]` in dialog footers, `[aria-disabled="true"]` on fields/labels, `label:has(+ :disabled)`, `fieldset[inert]`/`form[inert]`, and `form:has(:user-invalid) [type="submit"]`. | **Chosen.** |
| Existing primitives | Refines `.group` (`select` sizing, `z-index`, `>` combinators, split-button divider, `.ghost`, wrap) without adding `.split-button` or modifier classes. | **Reused.** |
| Application recipe | Forcing consumers to wire `form="id"` on every modal/card form or override `float: right` on dialog headers repeats boilerplate across every application screen. | Rejected for core anatomy. |
| Core extension, only if needed | Zero new classes or custom properties needed. | Not needed. |

API cost: zero new classes, zero new tokens. Selector changes stay inside `@layer cirth` and respect `@if $enable-classes` and `$parent-selector`.

## Contract

### 1. Dialog header flex layout (`A1-23`, Decision 2)

- Dialog header bands (`dialog > :is(#{$card-selector}, form:only-child) > header` and `dialog > #{$card-selector} > form:only-child > header`) use `display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; column-gap: var(--cirth-spacing); row-gap: 0.125rem;`.
- No `float: right` / `float: left` and no hardcoded `28 / 22` vertical margin formula remain.
- `<button class="close">` (and `[rel="prev"]` in classless builds) takes `order: 1; flex: 0 0 auto; margin-block: calc(#{$close-offset} * -1); margin-inline: auto calc(#{$close-offset} * -1);`, so placing `.close` **after** the heading in DOM order (recommended for logical focus and screen-reader order) or **before** the heading (existing markup) both place the icon at the inline end, vertically centered on the title row.
- `<hgroup>` sits cleanly on row 1 beside `.close`. A direct subtitle `<p>` following a heading (`> :is(h1, h2, h3, h4, h5, h6) ~ p`) takes `order: 2; flex: 1 0 100%;` so it drops cleanly onto row 2 below the title and close button in muted ink regardless of whether `.close` precedes or follows the subtitle.

### 2. Native `<form>` wrapping `<header>` and `<footer>` in `<dialog>` and `.card` (`A2-06`, Decision 3, `A1-11`)

- In `.card` / `<article>` (`src/components/_card.scss`), `> form:only-child` drops the `640px` stacked-form measure (`max-inline-size: none; margin-block: 0;`) and `> form:only-child > :is(header, footer)` receives the exact same full-bleed band geometry, surface, borders, radii, heading/subtitle rules, and command-footer flex layout as direct `> :is(header, footer)`. Inside `.grid`, cards with `> form:only-child > footer` pin the footer to the bottom edge.
- In `<dialog>` (`src/components/_modal.scss`), both `dialog > #{$card-selector} > form:only-child > :is(header, footer)` and direct `dialog > form:only-child` (such as `<dialog><form method="dialog"><header>...</header>...<footer>...</footer></form></dialog>`) receive the modal panel surface, border, padding, corner radius, elevation, `@starting-style` motion, print flattening, flex header, and end-aligned command footer.
- Plain `a[href]` joins `$footer-member` in dialog footers with `display: inline-flex; align-items: center; min-block-size: metrics.$control-block-size;` so links align beside buttons.
- Dialog scrolling raises `scroll-padding-block` to `6rem` and raises sticky header/footer activation to `@media (height >= 30rem)` so wrapped footers and multi-line headers do not obscure focused controls (WCAG 2.4.11).

### 3. `.group` / `[role="group"]` refinements (`A1-10`, `A2-02`)

- Child layout rules use direct `>` combinators so controls inside a nested `<menu popover>` or `<div popover>` (such as a split-button dropdown) are never styled as joined group segments.
- When a group contains both a `select` and a text `input` or `textarea`, `> select` takes `flex: 0 1 auto; width: auto;` so it sizes to its label while the text field takes remaining space. A `select` paired only with a button keeps `flex: 99 1 0%`.
- Invalid controls (`:is([aria-invalid="true"], :user-invalid:where(:not([aria-invalid])))`) lift to `z-index: 1` (below `:hover` at `2` and `:focus-visible` at `3`) so red error borders are not covered by adjacent sibling borders.
- Two adjacent filled buttons (excluding `.secondary`, `.ghost`, `[type="reset"]`, `[command="close"]`, `[command="request-close"]`, `[command="hide-popover"]`, `[popovertargetaction="hide"]`, `:disabled` and `[aria-disabled="true"]`) draw a subtle `1px` inline-start separator (`border-inline-start-color: color-mix(in oklab, currentColor 25%, transparent)`; `ButtonText` under `forced-colors: active`) for native split buttons.
- `.ghost` buttons inside `.group` take `border-color: var(--cirth-form-element-border-color)` so they join the group's shared frame cleanly.
- Text inputs and textareas inside `.group` keep `min-inline-size: min(100%, 8rem)` so narrow screens and WCAG text-spacing overrides wrap onto a clean line rather than crushing fields to unusable widths.

### 4. `form:has(:user-invalid)` token swap, `[aria-disabled]` and `[inert]` (`A1-25`, `A2-03`, Decision 6)

- `filter: grayscale(1)` is removed from `src/content/_button.scss`. Instead, `form:has(:user-invalid) :is(button[type="submit"], input[type="submit"]):not(:disabled, [aria-disabled="true"])` swaps its surface, border, shadow and ink tokens (`--cirth-background-color: var(--cirth-surface-raised)`, `--cirth-border-color: var(--cirth-form-element-border-color)`, `--cirth-color: var(--cirth-muted-color)`, `--cirth-box-shadow: 0 0 0 transparent`), keeping contrast `>= 4.5:1` across all presets and schemes and creating zero stacking context. Hover/active restores strong ink so the button remains visibly clickable; under `forced-colors: active` it draws a dashed `ButtonText` border. Buttons without an explicit `type="submit"` are unaffected.
- `input` (excluding button/range/file inputs), `select`, and `textarea` with `[aria-disabled="true"]` share the disabled visual styling (`border-color`, `background-color`, `color`, `GrayText` in forced colors) with `cursor: not-allowed` and without `pointer-events: none`, and are excluded from `:hover`.
- Disabled label styling extends to `label:has(:is(input, select, textarea)[aria-disabled="true"])` and `label:has(+ :is(input, select, textarea):is(:disabled, [aria-disabled="true"]))`. (`label[aria-disabled="true"]` remains untouched until Lotto C.3.)
- Global `[inert]` is never dimmed. Only `fieldset[inert]` and `form[inert]` apply a light muted cue to their legends, labels, and form controls (using `GrayText` under `forced-colors: active`).

What this contract does **not** promise:
- It does not add JavaScript popover anchoring or roving focus to split buttons.
- It does not remove `label[aria-disabled="true"]` or `button[rel="prev"]` (scheduled for Lotto C.3).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| `dialog > article > header` used `float: right` and `28 / 22` margin formula | Inspected `src/components/_modal.scss:176-188` | `2236d516b` (`src/components/_modal.scss`) | Verified |
| `> form:only-child > :is(header, footer)` in `.card` and `<dialog>` had no band styling | Inspected `src/components/_card.scss` and `src/components/_modal.scss` | `2236d516b` | Verified |
| `.group` used descendant selectors and gave `select` `flex: 99 1 0%` beside `input` | Inspected `src/components/_group.scss:51-65, 147-166` | `2236d516b` (`src/components/_group.scss`) | Verified |
| `form:has(:user-invalid)` applied `filter: grayscale(1)` to buttons without `type` | Inspected `src/content/_button.scss:724-728` | `2236d516b` (`src/content/_button.scss`) | Verified |
| `[aria-disabled="true"]` on form fields and `label:has(+ :disabled)` were unstyled | Inspected `src/forms/_basics.scss:365-397` | `2236d516b` (`src/forms/_basics.scss`) | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Use flex `order: 1` on `.close` inside flex dialog header | Constraint + Maintainer Decision 2 | Enables accessible title-first DOM order while keeping existing `.close`-first consumer markup visually aligned without breaking changes. |
| Restrict `form:has(:user-invalid)` token swap to explicit `[type="submit"]` | Maintainer Decision 6 | Avoids dimming non-submit buttons that omitted `type="button"`, and eliminates the stacking context created by `filter: grayscale(1)`. |
| Scope inactive `[inert]` cues strictly to `fieldset[inert]` and `form[inert]` | Maintainer Decision 6 | Prevents washing out entire pages behind custom modal dialogs that mark `<main inert>`. |
| Use `color-mix(in oklab, currentColor 25%, transparent)` for split-button divider | Design + browser floor | Adapts automatically to light/dark schemes and primary/danger/contrast ink roles without adding a new token, while staying within Chrome 123 / Firefox 130 / Safari 18.2 (relative color with `currentColor` requires Chrome 131). |

## Acceptance

- [x] The scope outcome follows good native defaults, few composition primitives and application recipes; zero new core classes or tokens are added.
- [x] Class-only tokens and print resets remain guarded behind `@if $enable-classes` so nothing leaks into `dist/cirth.classless.css`.
- [x] `@media print`, Shadow DOM `:host`, and scoped `[data-theme]` subtrees flatten and remain legible (including `<dialog><form method="dialog">` and form-wrapped card bands).
- [x] `forced-colors: active` and `any-pointer: coarse` (44px target floor) are verified.
- [x] This spec is indexed in `specs/README.md`.
- [x] Every added or retained public `:root` token has a documented, concrete consumer customization use case (none added here).
- [x] Failing-before / passing-after tests in `tests/remediation-r2-b1.spec.js` pass across Chromium, Firefox and WebKit, alongside `tests/modal.spec.js`, `tests/card-footer.spec.js`, `tests/group-search-radius.spec.js`, `tests/forms-validity.spec.js`, `tests/remediation-a1.spec.js` and `tests/remediation-b2.spec.js`.
- [x] Documentation updated in `docs/src/pages/components/modal.md`, `docs/src/content/demos/modal.html`, `docs/src/content/demos/recipe-mobile-drawer.html` and `docs/src/pages/content/button.md`.

## Open questions

None.
