# Choice presentation and interaction motion

| | |
| --- | --- |
| Issue | Maintainer request, 2026-11-15 |
| Status | Branch implementation over `eb8ce232c`, 2026-11-16 to 2026-11-17, committed in `075b7f0dc`, unreleased; Draft of 2026-11-15 below its history |
| Baseline | Working tree over `b75dec5cc80052c0e62ccc06380032ea6e25f505`, package 0.17.0; `dist/cirth.min.css` `6bf30e50…6689` |
| Breaking | Yes: default `.segmented` presentation changes and a row or a column by width replaces wrapping; switch motion and forced-color defaults change |
| Related / supersedes | Replaces the joined/accent/visible-dot presentation of [segmented radio](segmented-radio.md) and the thresholds of [row or column](segmented-row-or-column.md), whose other responsibilities remain. Refines switch motion in [choice marks](choice-marks.md) and motion in [default theme refresh](default-theme-refresh.md) |

Use a coherent recessed track and raised selection for native segmented
radios, and state motion that remains correct under user preferences.

## Scope and API review

Outcome: **Existing primitives and native defaults**. `.segmented` already
owns a single native choice; a checkbox with switch role owns a binary
state. Docs Preview/Code duplicated the first presentation and now reuses
it. No `.animated`, no motion opt-in, no extra public class or token.
Docs icon choreography remains site CSS, not a library icon/state API.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native radios | Supply name, values, keyboard and form semantics | Keep them |
| Existing `.segmented` | Correct semantic opt-in, different presentation | Redefine its visual grammar |
| Docs-only paint | Two implementations of the same common choice treatment | Removed from the docs |
| Additional segmented or animation variants | Adds repeated opt-ins without a distinct responsibility | Reject |
| JS animation runtime | Changes the CSS-only delivery model | Reject for core |

## Contract

- Segmented remains a fieldset with legend and labels containing radios.
  Shared names, values, native arrow-key behavior, disabled state and
  submission do not change. No tab semantics are implied by appearance.
- The labels draw one continuous recessed track (`--cirth-surface-recessed`,
  the separator edge `--cirth-muted-border-color`) on its outside edges
  only: the first and last *rendered* option carry the ends
  (`:nth-child(1 of label:not([hidden]))`), the column carries them top and
  bottom. Each option after the first rendered one overlaps the one before
  by an edge (`> label:not([hidden]) ~ label`), so no hairline shows at a
  fractional pixel ratio, whatever is hidden or unrendered between them.
  The fieldset paints nothing, so its legend stays above the track and the
  track is as wide as its options, except in `.actions` and `.toolbar`
  (below). Unselected options have no divider and the muted ink
  (`--cirth-color` under a fine hovering pointer); every label is in the
  medium weight (`--cirth-font-weight-medium`).
- The chosen option has a raised surface (`--cirth-surface-raised`) inset by
  one edge's width (`--cirth-border-width`) from the track's edge, with the
  control edge (`--cirth-form-element-border-color`) and a radius one edge's
  width under the track's (`max(0, radius − edge)`), and the strong ink: the
  geometry of the docs' original Preview/Code control. It is the label's
  `::before` behind its text.
- Radios cover their label (`position: absolute; inset: 0`, full size, no
  margin or border, `opacity: 0`), so their box is the option's; never
  `display: none`. Focus is an outline around the option (`:focus-visible`,
  and `:focus` on the radio for WebKit's arrow keys), above its neighbours;
  choice is the inner surface and edge. Forced colours: the chosen edge is
  2px of `Highlight`, disabled options `GrayText`, the outline the system's.
  On paper the chosen edge remains.
- Each option is at least 44px (`metrics.$control-block-size`), so the track
  stands as tall as a button or field beside it; an option whose label wraps
  is taller. A group is a row from 6rem per rendered option for two or three
  options and from 6.5rem per option from four (more than eight count as
  eight, 52rem); narrower, one column. Options with `hidden` do not count
  (`:has(> :nth-child(n of label:not([hidden])))`), as they do not draw,
  also when `hidden` changes after the first render. `hidden="until-found"`
  is not supported on an option: it matches `[hidden]` and is not counted,
  but keeps its box, so the track would show an empty segment without its
  end; the docs say to use `hidden`. A query sees the group's width, never
  its labels, so these widths are set above common labels in the widest
  system font measured, DejaVu Sans, system-ui on many Linux desktops
  (Monthly, Yearly, Lifetime: 5.7rem each; Overview, Activity, Settings,
  Members: 6.3rem). Labels wrap between words. In a group that can become a
  column (a size container, the default) a word that does not fit breaks
  inside its option (`overflow-wrap: anywhere`, set under `@container
  cirth-segmented (width >= 0)`), so the row stays inside its group whatever
  the font, the translation or the text spacing.
- In a flex row or a table cell the group's intrinsic width is its
  threshold (`contain-intrinsic-inline-size`): in a flex row it keeps a row
  when the row has room and becomes a column when the row is narrower; a
  table cell does not shrink below it, so the table widens. In `.actions` (not a
  table cell that carries the class) and `.toolbar` its options fill that
  width (`justify-content: stretch`), so the next item follows at the
  line's gap and an end group meets the line's end; in other flex rows and
  cells the options keep their widths. A visible legend in such a line
  stands above the track, and the line centres the button against both:
  the docs advise a visually hidden legend when the line names the choice.
  `container-type: normal` on a group is a supported author override: a row
  as wide as its options that keeps its words whole (`break-word`) and never
  becomes a column, so it overflows a narrower container. Docs chrome sets
  only its compact metrics (2rem options, small text) and that override.
- Reuse existing duration/easing tokens through `--cirth-transition`, so a
  preset's timing reaches every new transition and the reduced-motion
  utility stops it.
- Switch movement uses `translate`, set as the state with no media query;
  its transition (`translate var(--cirth-transition)`) is declared under
  `prefers-reduced-motion: no-preference`, so under `reduce` it has no
  moving frame. Its sign follows `:dir(rtl)`. `place-items: normal` undoes
  the mark's centring, which Chromium applied to the thumb at rest.
- Selection motion is asymmetric. The arriving option has no transition:
  surface, edge and ink are there at once. The leaving option drops its edge
  at once and fades its surface and ink with `--cirth-transition` on
  `cubic-bezier(0, 0.9, 0.3, 1)`, starting 32ms in, so its first frame is
  under half. No initial-render animation, no layout animation, no queue on
  rapid changes.
- A shared sliding indicator is not provided: see the evidence. The
  per-option transition is the complete baseline, with no JS and no
  browser-floor increase.
- Preserve native disabled and validation semantics. The switch thumb shows
  its state with system colours in forced colours (off: outlined track,
  `CanvasText` thumb at the start; on: `Highlight` track, `HighlightText`
  thumb at the end; disabled: `GrayText`), without `forced-color-adjust:
  none`, so the engine still paints the focus outline.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current segmented and docs choices use distinct presentation | Source comparison | `src/forms/_segmented.scss`, docs `.docs-explorer-switch`; [audit](../docs/interaction-and-motion-review.md) | Verified |
| Switch uses margin and still moves with reduced motion | CSS transition duration 100ms, intermediate frame and active animation observed on named baseline CSS | Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; audit evidence JSON | Verified |
| Thumb loses state indication in forced colors | Chromium/Firefox emulation, Chromium image inspected | Named baseline, audit fixture | Verified for emulation |
| WebKit media query proves actual system-colour repaint | It did not repaint like the other emulations | Audit fixture | Invalid |
| New presentation and motion meet the contract | Not implemented or rendered when written; see below | Acceptance below | Reported, superseded by the rows below |

Implementation results, 2026-11-16 to 2026-11-17, Playwright 1.61.1 with Chromium
149.0.7827.55, Firefox 151.0 and WebKit 26.5, over the working tree's
`dist/cirth.min.css` SHA-256
`f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38`.
Captures and frame sequences are temporary (not kept in the repository).
macOS supplies the system font unless a row names another.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The baseline switch thumb sat 10px in at rest in Chromium | Painted red thumb at x 13 of a 43px track off, 3 in Firefox and WebKit; `place-items: center` of the mark rule applied to the block `::before` | Pixel probe on the baseline and the fix, three engines | Verified |
| Thumb painted inside the track, start when off, end when on, both directions | Red thumb's first and last painted pixel inside the track at the expected end | `tests/switch-state.spec.js`, three engines | Verified |
| Reduced motion: no animation, end position at once, pseudo-element included | `getAnimations({ subtree: true })` empty after a change; frame sequences under `reduce` show one final frame | Same file; frame tool, three engines | Verified |
| Motion allowed: `translate`, never a margin; a reversal ends at the start | Transition properties; position after the reversal | Same file | Verified |
| Forced colours (emulated) keep four states and focus apart | Thumb against track differs for off, on, disabled off, disabled on, invalid on; focus outline solid | Same file, Chromium and Firefox; WebKit skipped (see the Invalid row) | Verified for emulation |
| Direction set only by CSS is not followed | With `direction: rtl` and no `dir`, the thumb still goes right | Same file | Verified (recorded limit) |
| Track, ends, overlap, 44px, radio covering the option | Overlap 0.5–1.5px in row and column; ends on the rendered options; label ≥ 44px; radio box within 1.5px of the label | `tests/segmented.spec.js`, three engines | Verified |
| Legend above the track; a hidden last option leaves the ends to the one before | Legend bottom ≤ track top; the shown last option carries the end edge and radius | Same file | Verified |
| Height equals a button and a field beside it | Within 0.5px in four presets × two schemes | Same file (default); a fixture over all presets, three engines | Verified |
| No seam at fractional pixel ratios | Before the overlap, WebKit at DPR 1.25 showed a one-pixel lighter line between options (channel difference 13); with it, a line through the track, across every boundary, in a row and in a column, with a hidden label and a hidden input between options, differs from its first pixel by 0 in 23 of 24 cases and by 1 of 255 in one (Chromium, row, DPR 1.1, 0.6px from a boundary), not visible at 16×; the fixture beside a button and a field differs by 2 of 255 at most (WebKit, DPR 1.1) | Track sampling at DPR 1, 1.1, 1.25, 1.5, three engines | Verified |
| Asymmetric motion | Only the leaving option animates; the arriving one is full at its first frame; under `reduce` no animation | `tests/segmented.spec.js`; frame sequences at 0/16/33/50/100/150/200/250ms, Metro at 83/167ms, three choices within 66ms | Verified |
| Thresholds of 4.5rem and 5.5rem per option (first implementation) hold common labels | Rows at the threshold overflowed their group: Monthly/Yearly/Lifetime takes 255px against 216px, and in a line of actions the track covered the button beside it | UX review L2 on captures; min-content measurements | Invalid |
| Thresholds of 5.5rem and 6rem per option (second implementation) hold common labels | They held at the threshold in macOS's system font; in DejaVu Sans, system-ui on Ubuntu where CI runs, Monthly/Yearly/Lifetime need 272px against 264, Overview/Activity/Settings/Members 401 against 384, the five context labels 489 against 480 | `tests/segmented.spec.js` on macOS; a width search in system-ui, DejaVu Sans 2.37.3, Arial and Verdana, three engines; CSS and UX reviews L3 | Invalid |
| `overflow-wrap: break-word` keeps a row inside its group | In a grid of `auto` tracks it does not lower an option's smallest width: with WCAG 1.4.12 text spacing the track overflowed its group and covered the button beside it; this build mutated back to `break-word` fails the 1.4.12 test | Fixture and mutation run, Chromium 149.0.7827.55 | Invalid |
| Thresholds of 6rem and 6.5rem per option hold labels of up to eight letters whole | At the threshold and 1rem above it, Monthly/Yearly/Lifetime, Small/Medium/Large and Overview/Activity/Settings/Members are one row with every word on one line, inside the group, clear of a button beside them in `.actions`, no page overflow; a pixel below the threshold each is a column; three short options stay a row on a 320px page (288px of content, the threshold exactly) and a 12rem box makes them a column | `tests/segmented.spec.js`, three engines; the same file with DejaVu Sans 2.37.3 as the UI font (108 passed): an `@font-face` from a data URL appended to the stylesheet with `--cirth-font-family: "DejaVu Sans"`, which replaces system-ui at the head of the stack; the font is loaded when the page is set (`document.fonts.status` "loaded" in three engines) and changes the widths (Monthly/Yearly/Lifetime need 272px against at most 264 in macOS's font); a width search in system-ui, DejaVu Sans, Arial and Verdana | Verified (DejaVu Sans on macOS, not on Linux) |
| The same tests pass in CI on Ubuntu | Not run: this task pushes nothing | CI | Reported |
| Five labels past eight letters stay inside a row at the threshold | All, Marketing, Application UI, E-commerce, Blog & articles at the threshold: one row, nothing overflows the group or an option, the button beside it clear; in macOS's font Application UI, E-commerce and Blog & articles take two lines, at the space or after the hyphen; in DejaVu Sans `Application` breaks inside its option (531px would hold it whole) | `tests/segmented.spec.js`; captures and the width search, three engines | Verified |
| Text spacing for reading (WCAG 1.4.12) | At the threshold in `.actions`, with line height 1.5, letter spacing 0.12em and word spacing 0.16em: three label sets stay inside their group and options, the button clear, no page overflow, in system-ui and DejaVu Sans; words break inside options | `tests/segmented.spec.js` (system-ui); a fixture with DejaVu Sans, three engines | Verified |
| The threshold counts rendered options | Three labels, one `hidden`, in a 13rem box: a row; all three shown: a column | `tests/segmented.spec.js`, three engines | Verified |
| In `.actions` and `.toolbar` the options fill the group | At 1440px the next item follows at the line's gap in all 16 cases (four presets, two schemes, two lines): 8px, 10px in Metro, whose spacing is wider. At 390 and 320px four options are a column as wide as the line, and the item after a three-option group wraps to the next line: the group needs 288px of the line's 358px, a consequence of the thresholds, not of the rule. An end group in `.toolbar` meets the bar's end at 1440 and, wrapped, at 390px (Default and Metro, light and dark); a `td.actions` keeps its options at their widths; without the rule (mutation) the test fails. The captures compare the L3 build (5.5rem thresholds, no rule), where 138px of the group stood empty before Export at 1440px, with this one | `tests/segmented.spec.js`; line and toolbar fixtures, Chromium; mutation run | Verified |
| A group in a 200px line of actions | Default: a column as wide as the line; with `container-type: normal`: a row with its words whole that overflows by 61px | Fixture, three engines | Verified |
| `overflow-wrap: anywhere` on every group (first L4 build) | With `container-type: normal` in an auto table at 390px the cell narrowed the group until Summary and Details broke into four or five lines (labels 90 to 114px tall); this build mutated back fails the table test | Fixture, three engines; CSS review L4; mutation run | Invalid |
| Words break only in a group that can become a column | A group set to `container-type: normal` does not match the size query: in a table cell its words stay whole and the table widens the page (`.overflow-auto` holds it); the default still passes the 1.4.12 test | `tests/segmented.spec.js`; fixtures, three engines | Verified |
| A row above its threshold keeps its words | At 700px the five context labels are one row, every word on one line, each radio covering its label | `tests/segmented.spec.js`, three engines | Verified |
| `hidden` changed after the first render | Hiding and showing the first, a middle and the last of three options in a 14rem box, LTR and RTL: two shown are a row, three a column; ends, inner corners and overlap follow the shown options; with hidden options counted (mutation) the test fails | `tests/segmented.spec.js`, three engines; fixture also at 10rem | Verified |
| A visible legend in a line of actions | The line centres its items against legend and track: the button's centre is 16px above the track's in `.actions` and `.toolbar`; with a visually hidden legend the centres match within 0.5px | Fixture, three engines; `tests/segmented.spec.js` for the hidden legend | Verified (recorded limit) |
| `container-type: normal` keeps a row as wide as its options | One row, the line's gap after it | `tests/segmented.spec.js` | Verified |
| Ends and overlap follow the rendered options | With a hidden first option and a hidden input between two options, in a row and a column, LTR and RTL: the first rendered option starts at the group's edge, the legend stays above, the overlap stays 0.5–1.5px | Same file | Verified |
| The class draws the docs' original Preview/Code control | At the docs' size (38px track, small text) the original control (`.docs-explorer-switch` of `eb8ce232c`) and `.segmented` measure alike, light and dark: track 38px, chosen surface 32px inside a 1px edge that starts 2px from the track's outer edge, edge radius 5px with the default 6px corner, labels at weight 500. The first implementation drew a 4px inset with a 1px radius and regular labels, a square box (maintainer, 2026-11-17) | Side-by-side fixture, Chromium 149.0.7827.55, at DPR 2 | Verified |
| Unselected and hovered ink on the track | Muted 5.29:1 or more, hover 9.24:1 or more, on the page, in a card and in a dialog, in the default, Material, Metro and Plain, light and dark | Computed colours, Chromium 149.0.7827.55 | Verified |
| The invariant for named durations | The baseline's switch thumb (`margin var(--cirth-duration-fast)`) fails `check:dist`; this build passes it; injected durations in `transition-delay`, an alias and a negated media are caught | `node scripts/check-dist.js`, Node 24.18.0, mutation runs | Verified |
| Forced colours: focus and choice are two shapes | Chosen and focused, unchosen focused, neighbour of the chosen, column, RTL: outline outside, `Highlight` edge inside | Captures, Chromium and Firefox emulation | Verified for emulation |
| Print keeps the choice's edge | Chosen `::before` opacity 1 with a visible edge under print media | `tests/segmented.spec.js` | Verified (emulated print media) |
| A shared sliding indicator holds at the floor | Prototype: a `::before` placed by `grid-column` does not animate in any engine; a translation by index slides but forces equal widths; anchor positioning slides in Chromium and WebKit, not in Firefox 151, and is absent from Chromium 123, Firefox 130 and Safari 18.2 per compatibility data | Prototype fixtures, three engines; floor support Reported | Invalid for the floor |
| Tab focus on a segmented option at t=0 in WebKit, first capture | The capture pressed Tab without Option; default Safari leaves radios out of Tab, so focus never reached the group and the frame proved nothing | Frame tool, WebKit 26.5, 2026-11-16 | Invalid |
| Tab focus on a segmented option at t=0 in WebKit | With Option+Tab the radio takes focus and the option shows a full, solid ring in the first frame | Frame tool and a fixture, WebKit 26.5 | Verified |
| No animation at first render in the docs | `getAnimations()` at the first frame is empty on load, including with a dark site saved | Frame tool on the docs built from this tree (`cirth-docs.css` `5e79202cb5108139f2d6fd2cc6c0d479382a45f784ebdec72c94aa030464f130`), three engines | Verified |

## Decisions

Share the treatment through `.segmented`, not through copied docs rules.
Retain the native semantics rather than imitate a tab widget. Animate
feedback, never focus visibility or activation timing. The labels draw the
track because a fieldset paints around its rendered legend and spans its
container (CSS and a11y reviews, 2026-11-15). The leaving option's edge
goes at once because two full surfaces read as two choices (UX review,
2026-11-16). Thresholds are set above common labels in the widest system
font measured: the first widths let rows overflow (UX review L2), the
second held in macOS's font but not in DejaVu Sans, Ubuntu's system-ui
(CSS and UX reviews L3). No width holds every label, so in a group that
can become a column a word that does not fit breaks inside its option
rather than pushing the track over the next control: a broken word stays
readable, a covered control does not work (WCAG 1.4.12). This reverses, for
that group, the `break-word` decision of
[row or column](segmented-row-or-column.md), which rejected `anywhere`
because it broke Marketing and Application in a row narrowed above its
threshold: `anywhere` gives each option an equal share of the free space,
so near the threshold a long word can break while another option has room
(Application in DejaVu Sans at 520px), but well above it the words stay
whole (700px). A group set to `container-type: normal` keeps `break-word`,
so a table can scroll it rather than break it letter by letter (CSS review
L4). The threshold counts rendered options, as the track's ends do. In
`.actions` and `.toolbar` the group's width is its threshold whatever its
labels, so its options fill it (UX review L3); in a block the group spans
its container, in any other flex row or table cell its width is the
threshold, and in both the options keep their widths. A group in
`.actions` as wide as its options was considered and not adopted: sized by
its options it never becomes a column, so in a narrow line it overflows
(61px) where the default stacks; an author who accepts that writes
`container-type: normal`. A visible legend in a line misaligns the button
by 16px; making `.actions` align on the last baseline would change every
line of actions, so the docs advise a visually hidden legend when the line
names the choice (UX review L4).
The chosen surface's inset, its radius and the medium weight are the docs'
original Preview/Code control's, which this class replaced (maintainer,
2026-11-17).
The per-option fade is the complete behaviour; no shared indicator, since
none holds at the browser floor without JS. Translation keeps the switch
off the layout; the CSS-only direction case is a recorded limit rather than
a reason to animate a margin.

## Acceptance

- [x] Keyboard, submission, disabled, validation, RTL, long labels and
      narrow row/column compositions retain their contracts.
- [x] Focus/selection and switch position remain distinguishable in all
      presets and forced-colour emulations; Windows contrast themes are a
      manual check outstanding.
- [x] Reduced motion prevents actual moving frames, including pseudo-elements.
- [x] Rapid changes interrupt cleanly; no initial animation or layout shift.
- [x] Docs reuse the implemented segmented appearance; specimen styles are
      not patched by docs CSS. Icon motion preserves accessible names/state.
- [x] Existing browser floor, scoped/classless and module exclusion hold;
      lint/build/check:dist and targeted behavior checks pass.
- [x] Choice and motion docs, changed spec clauses and migration are updated.

## Migration

Existing `.segmented` markup remains valid, with a new appearance. A group
no longer wraps: it is a row or a column by its width, 6rem per rendered
option up to three and 6.5rem from four (Upgrading, Segmented groups).
Remove local overrides intended only to imitate the docs switch after
checking the new default. Custom legacy paint belongs to application CSS;
there is no second legacy class. To keep a group a row whatever its width,
set `container-type: normal`. Passive radios outside `.segmented` retain
their mark presentation. A switch moved by `margin-inline-start` in an
author's CSS should move by `translate`.

## Open questions

None for the contract. Manual: Windows contrast themes, screen readers, a
system-level reduced-motion setting in Safari and iOS.
