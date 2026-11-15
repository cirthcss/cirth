# Accent text that reads 4.5:1 for any accent

| | |
| --- | --- |
| Issue | Known defect 1 in [default-palette](default-palette.md); measured again for gh#89 |
| Status | Landed in v0.17.0: every acceptance check passed (2026-10-26) |
| Baseline | `395698bda` on `feat/v0.17-finish` |
| Breaking | No: the default theme and every preset paint the same accent text; only accents that failed 4.5:1 get darker (light) or lighter (dark) text |

Current branch, 2026-11-13: later revisions in this file are recorded in
`392b87aca` and remain unreleased. Earlier release/baseline and ledger entries
are historical; they do not certify the current tree.

`--cirth-primary-text` is the accent as text: links, the current position,
focus rings. [surface-and-edge-model](surface-and-edge-model.md) promises it
reads 4.5:1 on every surface level for any accent, and it does not. In light
it is the accent with its OKLab lightness capped at 0.52; in dark, raised to
at least 0.72. Lightness is not what WCAG measures. Greens, teals and cyans
are more luminous at the same lightness, and a light, saturated accent keeps
its chroma when its lightness drops, leaves the sRGB gamut, and is clipped by
the browser back to something lighter. A teal accent prints its links at
3.83:1; a deep red one, in dark, at 3.70:1. After this change the text role
caps the luminance itself, so it reads at least 4.5:1 on every level of the
default surface ladder for every accent, and the accents that already passed
paint exactly as before.

## Contract

After this lands:

- In light, `--cirth-primary-text` is the accent with its lightness capped at
  0.52, as today, then scaled toward black in linear light until its relative
  luminance is at most 0.1409. That luminance reads 4.6:1 on the darkest
  level of the default ladder, the recessed one.
- In dark, the accent with its lightness raised to at least 0.72, as today,
  then mixed toward white in linear light until its relative luminance is at
  least 0.2766, which reads 4.6:1 against the lightest level, the overlay.
- The scaling clamps each channel to the sRGB range first, as the browser
  does when it paints, so the cap holds for accents that leave the gamut.
  It changes no hue: scaling linear channels keeps their ratio.
- The default accent and the accents of plain, material and metro paint the
  same accent text as before, in both schemes, with and without
  `prefers-contrast: more`: none of them reaches the cap.
- `--cirth-primary-focus` and every role that reads `--cirth-primary-text`
  follow it.
- The token computes to `oklch()`, as before: the capped colour is read back
  into OKLCH, so `getComputedStyle` returns the same notation as for every
  other colour, and the same numbers for the default and the presets.

It does **not** promise:

- 4.5:1 on a canvas of your own outside the default ladder. The caps are
  numbers measured on the default levels, because a colour derivation in CSS
  cannot read the luminance of a second colour. A much darker light canvas,
  or a lighter dark one, needs its own check, as
  [surface-and-edge-model](surface-and-edge-model.md) already says.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A lightness cap cannot hold 4.5:1 for every accent | For in-gamut text the cap would need 0.505 (4.59:1 worst at hue 144° and full chroma; 0.51 gives 4.49:1). For a light, saturated accent whose chroma does not exist at the capped lightness, the browser clips it: 3.84:1 at 0.52 and still 4.08:1 at 0.505 for `oklch(0.8 0.268 143)`, 4.04:1 for `oklch(0.7 0.17 200)` | `dist/cirth.css` at `395698bda`; Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5 give the same ratios, so all three clip per channel | Verified |
| The dark clamp fails too | `oklch(0.25 0.28 30)` reads 3.70:1 at `max(l, 0.72)` | Same build, Chromium 149.0.7827.55 | Verified |
| A luminance cap holds for every accent | 288 accents per scheme (24 hues; lightness 0.45 to 0.9 in light, 0.25 to 0.85 in dark; chroma 0.05 to 0.28, many out of gamut): worst 4.57:1 in light and 4.59:1 in dark, in all three engines | Prototype over the same build, same engines, 2026-10-26 | Verified |
| The default and the presets are unchanged | Painted accent text before the change: default `163,27,176` / `235,95,249`, plain `28,101,200` / `112,166,245`, material `103,80,164` / `208,188,255`, metro `0,80,239` / `117,163,252`, and under `more` `109,26,118` / `241,170,247` and the presets' own | Same build, Chromium 149.0.7827.55 | Verified |
| The luminance caps hold, as built | `tests/surface-depth.spec.js` (accent text reads 4.5:1 on every level for any accent): nine accents chosen to break the lightness caps, both schemes; it fails in both with the lightness caps alone | `dist/cirth.css` from this change, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-10-26 | Verified |
| Nothing the default or a preset paints changes | Painted `--cirth-primary-text`, old derivation injected against new: identical in 48 cases (three engines, two schemes, with and without `more`, default and three presets) | Same build, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 | Verified |
| The token export resolves the new value | `npm run check:tokens`: 717 colour comparisons within ΔOklab 0.002 of the three engines, with `primary-text`, `primary-focus`, `form-element-focus-color` and dark `progress-color` exported rather than listed | Same build | Verified |
| The size budgets hold | `cirth.min.css` within 17500 B gzip | Same build | Verified |
| The token computes to `oklch()` with the same numbers | Wrapped in `oklch(from … l c h)`, a link computes to `oklch(0.52 0.228 324)` in light and `oklch(0.72 0.245 324)` in dark in all three engines, and the painted text is identical to the old derivation in 48 of 48 cases; `check:tokens` 717 comparisons within ΔOklab 0.002 | `dist/cirth.css` from this change, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-10-26 | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Cap the luminance, after the lightness cap | Constraint | The lightness cap alone fails for luminous hues and clips out of gamut. Keeping it first leaves every accent that passed today unchanged, so the default and the presets paint the same text |
| Rejected: lowering the lightness cap to 0.51 or 0.505 | Evidence | Measured above: not enough at full chroma, and nowhere near enough once the browser clips. It would also darken the default's links for nothing |
| Rejected: capping chroma | Design | The chroma ceiling depends on hue and lightness and cannot be computed in CSS; any fixed cap dulls the default magenta |
| Read back into `oklch()` | Maintainer, 2026-10-26 | A first version returned the `color(srgb-linear …)` itself, and the token computed to that notation; wrapping it in `oklch(from … l c h)` costs nothing and keeps every colour token in one notation. The default reads back `oklch(0.52 0.228 324)` in light and `oklch(0.72 0.245 324)` in dark, as before |
| 4.6:1, not 4.5:1 | Constraint | The painted colour is rounded to 8 bits per channel; the margin keeps every measured accent above 4.5:1 after rounding |

## Acceptance

- [x] A test holds `--cirth-primary-text` at 4.5:1 or more on every level for
      a set of accents that includes luminous and out-of-gamut ones, in both
      schemes and three engines, and fails with the lightness caps alone.
      `tests/surface-depth.spec.js`, 2026-10-26.
- [x] The default and the three presets paint the same accent text as
      before, in both schemes and under `prefers-contrast: more`.
      48 of 48 identical (ledger).
- [x] `npm run check:tokens` and `npm run check:size` pass.
      Both pass; the token export resolves the linear relative colour inside
      the `oklch()`.
- [x] Colors, Customization and [default-palette](default-palette.md)
      describe the new guarantee; `CHANGELOG.md` records the fix.
      Colors, Customization and Upgrading describe it; default-palette's
      known defect 1 is closed; the changelog has it under Fixed.

## Revision 2026-11-12: the active text role

| | |
| --- | --- |
| Issue | R1 of `docs/design-audit-2026-11-12.md`; residual of [page-notices](page-notices.md), revision 2026-11-11 |
| Status | Contract written before the code, implemented locally 2026-11-12; not landed |
| Baseline | `dist/cirth.min.css` `67d013e4…`, HEAD `aa3c8e988` with the branch's uncommitted work |
| Breaking | No markup changes. The default theme's hovered, pressed and focused accent text, and Plain's and Metro's in light, paint a little darker in light and a little lighter in dark; Material and every dark preset paint as before |

`--cirth-primary-active` is the accent as text while a link or a quiet
control is hovered, pressed, focused or current. Colors documents it as
"darker in light, lighter in dark", and nothing held it to a ratio. In the
default dark theme it was *less* luminous than the resting text role
(`#e841f8`, luminance 0.277, against `#eb5ff9`, 0.327), while an outline or
ghost control's hover lays 12% of that resting text over its ground and
lightens it. The label fell to 3.97:1 over a success notice, 3.84:1 in a
dialog and in a popover, 3.52:1 over a notice in a dialog. In light, the
pressed state lays 12% black over the hover wash: the default's label fell
to 4.33:1 on the page and 3.89:1 over the recessed column heads of a framed
table, Plain's to 4.34:1.

### Contract

After this lands:

- In light, `--cirth-primary-active` is the accent mixed 83.5% toward black
  in OKLCH, as before, then scaled toward black in linear light until its
  relative luminance is at most 0.068, the same operation as the text
  role's cap.
- In dark, the accent with its lightness raised by 12.4% and at least to
  the text role's 0.72, chroma by 13.2%, then mixed toward white in linear
  light until its luminance is at least 0.40. Hover in dark is therefore
  never darker than rest.
- The label of every quiet variant (outline and ghost, with and without
  `.secondary`, `.contrast` or `.danger`, and a link styled as one) reads
  4.5:1 or more at rest, hovered, pressed and focused, measured as painted
  with the washes composited, on the canvas, the raised level, a card's
  band, the recessed column heads of a framed table, the overlay of a
  dialog and a popover, and every notice fill, in a dialog too: default,
  every shipped preset and the probe accent, both schemes, with and
  without `prefers-contrast: more`, in Chromium, Firefox and WebKit.
- The same holds for the outline and ghost labels with a set of hard
  accents (luminous, dull, light and out-of-gamut) on the surfaces where
  a wash moves the ground furthest toward the label.
- Links take the same role on hover, so they gain the same margin. The
  geometry, the washes and the order of emphasis between variants do not
  change. `prefers-contrast: more` keeps its own, stronger derivation, under
  the same cap and floor, so an author's accent cannot undo it there
  either (a review on 2026-11-12 found a dark `oklch(0.25 0.28 30)` accent
  hovering at about 1.3:1 under `more` without them).
- So do the outline primary's border and the accordion's open summary,
  which read the same role.

It does **not** promise:

- 4.5:1 on a ground of the author's own outside these surfaces, as for the
  text role.
- Anything about the colour while a transition runs: the endpoints are
  measured once the transition has finished, which is what a reader sees
  hold.

### Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Fix the role, not the button or the notice | Brief, Design | Every consumer of the role (links, outline, ghost, the accordion's open summary) had the same missing guarantee; a `.notice .outline` override would leave dialogs, popovers and the pressed state failing |
| Rejected: keeping the resting text on hover | Evidence | `--cirth-primary-text` itself reads 4.14:1 on the hovered ground over a dialog's error notice in the default dark theme: the wash, not only the label, moves the ground |
| Rejected: a smaller hover wash | Design | It changes the variants' emphasis and still leaves the pressed wash in light; the brief asks to keep geometry and emphasis |
| 0.068 and 0.40 | Evidence, prototype | The smallest round values that keep every case above 4.5:1 with a margin for 8-bit rounding: 0.075 and 0.35 failed (4.29:1 over a success notice in a dialog, 4.32:1 pressed on the recessed heads with a red accent); 0.38 passed on the 2026-11-11 notice fills and failed once the notices' fills were strengthened the same day ([page-notices](page-notices.md#revision-2026-11-12-a-fill-that-reads-one-edge-rule-an-optional-icon)): a dull blue accent read 4.46:1 over a success notice in a dialog. 0.40 holds both |
| `max(l * 1.124, 0.72)` in dark | Design | Hover starts from at least the text role's lightness, so the floor only has to add what the wash takes away and the hue keeps its chroma step |

### Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The default dark outline on a success notice reads 3.969:1 on hover | Shipped notice fixture's markup under the distributed CSS, pointer hover, transition finished; `tests/control-text-contrast.spec.js` "with motion" fails at 3.969:1 | `dist/cirth.css` from `67d013e4…`, Chromium 149.0.7827.55, 2026-11-12 | Verified (reproduces the audit's 3,969:1) |
| The defect is wider than the outline in dark | Same spec, every quiet variant × four states × twelve grounds: fails in default light (pressed on every ground but a band, worst ghost 3.89:1 on recessed heads), default dark (hover, focus and pressed from the raised level up, worst 3.52:1), probe light and Plain light (pressed on recessed heads); secondary, contrast and danger pass everywhere | Same artifact, Chromium 149.0.7827.55 | Verified |
| The role holds every case, as prototyped with 0.38 | `scripts/contrast-matrix.cjs` (evidence folder `docs/audits/2026-11-12-visual-completion/`): 18,816 readings (14 variants × 4 states × 14 grounds × 4 presets × 2 schemes × 3 engines), none under 4.5:1, worst 4.656:1 (ghost pressed on the recessed heads, Metro light, Firefox); before: 114 of 1,568 Chromium default readings under 4.5:1 | `dist/cirth.min.css` `8d1f9b35…`, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-11-12 | Verified for that artifact |
| 0.38 holds every case | Failed once the notices' dark fill was strengthened: a dull blue accent `oklch(0.52 0.05 255)` read 4.459:1 hovered over a success notice in a dialog | Prototype with the notice revision, Chromium 149.0.7827.55, 2026-11-12 | Invalid (kept: the reason the floor is 0.40) |
| `prefers-contrast: more` had no bound | Review finding: an author's dark `oklch(0.25 0.28 30)` and light `oklch(0.8 0.268 143)` accents under `more`; `tests/control-text-contrast.spec.js` "light, more" and "dark, more" hard-accent tests fail on `88c2a18a…` and pass after the bounds were added to `src/theme/_contrast.scss` | Chromium 149.0.7827.55, 2026-11-12 | Verified |
| The scoped and classless builds | Scoped: the outline inside `.cirth` reads 4.5:1 on hover over a success notice in a dialog, a control outside `.cirth` gets no `--cirth-primary-active`; classless: links read 4.5:1 on hover in a dialog. Three of these four checks fail on `67d013e4…` | `tests/control-text-contrast.spec.js`, Chromium 149.0.7827.55 | Verified |
| The shipped role (0.068 / 0.40, bounded under `more`) holds every case | `contrast-matrix.cjs`: 18,816 readings, none under 4.5:1, worst 4.656:1 (ghost pressed on the recessed heads, Metro light, Firefox); `tests/control-text-contrast.spec.js` in the full behavior suite on this artifact: 3,477 passed, 28 skipped (prefers-contrast not exposed, engine-specific), 0 failed, 0 flaky | `dist/cirth.min.css` `445e6242…`, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-11-12 | Verified |
| The token export resolves the dark role | A first build listed dark `primary-active`, `primary-underline-active` and `accordion-active-summary-color` as unrepresentable: the exporter did not evaluate `l * 1.124` inside `max()`. `scripts/lib/tokens.js` now does; `npm run check:tokens`: dark 229 tokens, 717 colour comparisons within ΔOklab 0.002 in three engines (`#f478ff`) | Same artifact | Verified |
