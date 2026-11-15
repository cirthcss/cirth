# Choice presentation and interaction motion

| | |
| --- | --- |
| Issue | Maintainer request, 2026-11-15 |
| Status | Draft; not implemented |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0 |
| Breaking | Yes: default `.segmented` presentation changes; motion and forced-color defaults change |
| Related / supersedes | Proposed replacement of joined/accent/visible-dot presentation in [segmented radio](segmented-radio.md); retain responsive responsibilities of [row or column](segmented-row-or-column.md). Refines switch motion in [choice marks](choice-marks.md) and motion in [default theme refresh](default-theme-refresh.md) |

Use a coherent recessed track and raised selection for native segmented
radios, and state motion that remains correct under user preferences.

## Scope and API review

Outcome: **Existing primitives and native defaults**. `.segmented` already
owns a single native choice; a checkbox with switch role owns a binary
state. Docs Preview/Code currently duplicates the first presentation.
No `.animated`, no motion opt-in, no extra public class or token proposed.
Docs icon choreography remains site CSS, not a library icon/state API.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native radios | Supply name, values, keyboard and form semantics | Keep them |
| Existing `.segmented` | Correct semantic opt-in, different current presentation | Redefine its visual grammar |
| Docs-only paint | Two implementations of the same common choice treatment | Migrate docs to the core treatment after verification |
| Additional segmented or animation variants | Adds repeated opt-ins without a distinct responsibility | Reject |
| JS animation runtime | Changes the CSS-only delivery model | Reject for core |

## Contract

- Segmented remains a fieldset with legend and labels containing radios.
  Shared names, values, native arrow-key behavior, disabled state and
  submission do not change. No tab semantics are implied by appearance.
- The fieldset has a continuous recessed track with internal inset. The
  selected option has a raised surface, visible boundary and strong ink.
  Unselected options have no joined-divider treatment.
- Radios can be visually hidden inside their label targets while remaining
  native and operable. Focus and selection use distinct non-colour cues;
  forced colors retains both. Do not use `display: none` on the controls.
- Preserve the existing 44px minimum for each option, long text, RTL,
  row/column behavior and intrinsic-size resilience. Docs chrome must not
  force its old compact metrics onto all application forms.
- Reuse existing duration/easing tokens. Fast 100ms and normal 200ms are
  initial design candidates to validate in motion, not mandatory timings
  detached from the preset or consumer's overrides.
- Switch movement uses transform instead of margin. Under reduced motion
  it has no moving intermediate state; the final state remains visible.
- Selection surfaces may transition opacity/transform without delaying
  checked, focus or activation. No animation on initial render, no layout
  animation, no feedback queue when the choice changes rapidly.
- A shared sliding indicator is not required until a CSS-only prototype
  proves variable widths, counts, RTL and column layout at the current
  browser floor. A complete per-option transition is the baseline;
  enhancements must retain it without JS or a browser-floor increase.
- Preserve native disabled and validation semantics. Correct switch thumb
  visibility with system colours; do not require consumers to add icons
  or parallel labels to repair the core state indication.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current segmented and docs choices use distinct presentation | Source comparison | `src/forms/_segmented.scss`, docs `.docs-explorer-switch`; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Switch uses margin and still moves with reduced motion | CSS transition duration 100ms, intermediate frame and active animation observed on named baseline CSS | Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; audit evidence JSON | Verified |
| Thumb loses state indication in forced colors | Chromium/Firefox emulation, Chromium image inspected | Named baseline, audit fixture | Verified for emulation |
| WebKit media query proves actual system-colour repaint | It did not repaint like the other emulations | Audit fixture | Invalid |
| New presentation and motion meet the contract | Not implemented or rendered yet | Acceptance below | Reported |

## Decisions

Share the treatment through `.segmented`, not through copied docs rules.
Retain the native semantics rather than imitate a tab widget. Animate
feedback, never focus visibility or activation timing. Do not promise
general shared-pill geometry based on fixed percentages or label counts.

## Acceptance

- [ ] Keyboard, submission, disabled, validation, RTL, long labels and
      narrow row/column compositions retain their contracts.
- [ ] Focus/selection and switch position remain distinguishable in all
      presets and forced-colour checks; manual platform limits are recorded.
- [ ] Reduced motion prevents actual moving frames, including pseudo-elements.
- [ ] Rapid changes interrupt cleanly; no initial animation or layout shift.
- [ ] Docs reuse the implemented segmented appearance; specimen styles are
      not patched by docs CSS. Icon motion preserves accessible names/state.
- [ ] Existing browser floor, scoped/classless and module exclusion hold;
      lint/build/check:dist and targeted behavior checks pass.
- [ ] Choice and motion docs, changed spec clauses and migration are updated.

## Migration

Existing `.segmented` markup remains valid, with a new appearance. Remove
local overrides intended only to imitate the docs switch after checking
the new default. Custom legacy paint belongs to application CSS; do not add
a second legacy class to the core. Passive radios outside `.segmented`
retain their mark presentation.

## Open questions

Validate selected-surface motion against a shared-indicator prototype before
choosing an enhancement. Scope the winner by measured browser capability;
no assertion of full-floor sliding support has been verified here.
