# Page notices: information, success, warning and error

| | |
| --- | --- |
| Issue | None yet: UX/UI audit of 2026-11-08, item R2 (audit) |
| Status | Implemented locally, 2026-11-08; contract revised and implemented locally 2026-11-11 (an edge on four sides, no bar) and 2026-11-12 (fills, one edge rule, an optional icon); not landed |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0 |
| Breaking | Yes, narrowly: a new class; an element that already carries `class="notice"` in a class build gains the notice's look. The 2026-11-11 revision changes how every notice of this unreleased class looks: no bar, a 1px edge on four sides, lighter fills |

Cirth had no message for the page: a success was an ordinary card, an error
summary another card with a header band. This adds `.notice`, a short block
that reports something about the page or the task, with `.success`,
`.warning` and `.error` for severity. The class decides how a message looks;
the markup decides how it is announced. Nothing here adds a role, a script,
an icon or a close button.

## Contract

The fill and edge percentages and the 3:1 edge threshold below were
replaced on 2026-11-12, and an optional icon was added: see
[the revision](#revision-2026-11-12-a-fill-that-reads-one-edge-rule-an-optional-icon).
The rest of this section holds.

Revised on 2026-11-11 (maintainer requirement U1, [revision below](#revision-2026-11-11-an-edge-on-four-sides-no-bar)).
The contract of 2026-11-08 and 2026-11-09 (a 4px bar, the family's full
tint in light, no perimeter, the bar kept in forced colours) is quoted
there; it no longer holds.

After this lands, in the class builds (default and scoped):

- `.notice` is a block with a `--cirth-border-width` edge on all four
  sides, 12px block and 16px inline padding at the default, and the control
  radius. There is no bar. Without a severity class it is neutral: the
  raised surface a card uses (`--cirth-card-background-color`), lighter
  than the page in both schemes, and the separator edge
  (`--cirth-muted-border-color`).
- `.notice.success`, `.notice.warning` and `.notice.error` mix the
  family's `-surface` role into that same level
  (`--cirth-card-background-color`, `in oklab`): 40% in light, 30% in
  dark. Their edge is the family's `-border` role mixed into that fill:
  in light 90% (success), 80% (warning) and 60% (error); in dark 70%, 60%
  and 50%. Each percentage is the least 10% step that keeps the edge at
  3:1 against the page and against a card the notice sits in, in every
  shipped preset and in three engines (a design threshold, not a WCAG
  requirement: the edge repeats what the title says); so the three edges
  weigh about the same, and each has less than half the contrast of the
  invalid field's full status edge against the page.
  Each scheme is one flat `light-dark()` branch.
  Links inside take the family's `-text` role, underlined. The title, a
  first heading or an opening `strong`, keeps the heading ink in every
  severity. No new colour, scale or token, and no custom property of the
  notice's own: this is a new place for roles the theme already defines and
  checks.
- The notice rebinds `--cirth-surface` to its fill, so a field or an
  outline button inside paints the notice's surface, not the page's.
- Its children lose their outer flow margins; two children sit a line apart
  (`--cirth-flow-line`, 8px). A first heading is set at the body size, so a
  notice reads as one message, not a section.
- `.notice` is a block of the flow, so it takes the element step after a
  paragraph or a form, whatever element carries it.
- A notice that is focusable (`tabindex="-1"`, as an error summary moved to
  after a reload) shows Cirth's focus ring when focused.
- In forced colours the browser drops the fill and paints the edge in the
  system's text colour: every notice is a 1px box, as a card or a fieldset
  is. Nothing but words carries the severity there; the documented pattern
  names the outcome in the title.
- In print every notice's edge is the print hairline
  (`--cirth-print-border-color`) on four sides, the browser drops the fill,
  and links inside a tinted notice print in the print ink, as every other
  link does.
- Nothing in the classless builds.

It does **not** promise:

- an announcement. `role="status"`, `role="alert"` or a live region are the
  author's choice and behave as the browser and the assistive technology
  make them behave; the class neither adds nor implies one;
- that severity reads without text. The documented pattern names the
  outcome in the title ("There are 2 problems with this form", "Saved");
  colour and the edge only repeat it, and in forced colours and print they
  do not;
- a 3:1 edge on the neutral notice. Its edge is the separator, a relation
  between two surfaces like a card's container edge, not the boundary of a
  control (WCAG 1.4.11 does not ask it of a non-interactive container);
- a 3:1 edge for an author's status colour lighter than the shipped ones,
  or on the recessed level (2.94–3.15:1 in light, where the documentation's
  current demo stage sits);
- dismissal. A close button that does nothing is worse than none;
- an "info" family. The neutral notice is the information message.

## Evidence ledger

Fixtures `/private/tmp/cirth-afr-2026-11-08/fx/current/feedback.html` and
`fx/proto/feedback.html` (temporary), over `dist/cirth.min.css` SHA-256
`39cd5b36…` (baseline), Chromium 149.0.7827.55.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Today a success and an error summary are ordinary cards | The only containers available; the error summary needs a header band and links in the primary colour | `fx/current/feedback.html` | Verified |
| Status text and ink are legible on every status surface | `-text` on `-surface` at least 5.70:1 and ink at least 6.47:1, default and three presets, light and dark | `evidence/before/contrast-chromium.json`, computed colours of the baseline artifact | Verified |
| The primary link colour is not legible on a status surface | 3.90:1 (success), 4.05:1 (warning), 4.13:1 (error) in dark at the default; 4.40:1 (error) in Plain light | Same file | Verified |
| The status bar clears 3:1 against its surface and the canvas | `-border` on `-surface` at least 3.50:1, on the canvas at least 3.87:1 | Same file | Verified |
| A tinted fill with a bar and no perimeter edge reads apart from a card and from an invalid field | Three rendered variants; the perimeter edge (fb1) repeated the invalid field's edge, the card edge (fb2) read as a card | UX review of the prototypes, 2026-11-08 | Reported |
| The recessed surface made the neutral notice look like a well, the primary bar like a selection | Same review, dark and light captures | Same | Reported |
| A live region present at load, or inserted with its content, is announced unreliably | Assistive technology literature cited by the accessibility review; not reproduced with a screen reader here | Accessibility review, 2026-11-08 | Reported |
| The first implementation added no token | It added `--cirth-notice-bar`, `--cirth-notice-surface` and `--cirth-notice-text` to the public builds; `tests/surface-derivation.spec.js` "the public token reference is exact" failed in three engines | Full behavior suite over `dist/cirth.min.css` `78809771…` | Invalid |
| In forced colours the fills go and the bar stays | Chromium's `forcedColors: "active"` emulation matched the media query but painted the fills; the bar computes `4px solid`. The fill replacement is the browser's forced-colours behaviour, not rendered here | `tests/notice.spec.js`; `evidence/a11y/forced-*.png` (temporary) | Reported |

Implementation results, 2026-11-08, over `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` built in the isolated
copy `/private/tmp/cirth-afr-2026-11-08/work` (temporary) from the working
tree; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5. The full behavior
suite as CI runs it (`--retries=2`): 3,120 passed, 0 failed, 22 flaky (every
first failure a timeout, under a load average of 23), 18 skipped; `check:a11y`
reports no new WCAG 2.0–2.2 A/AA violation over 129 pages, four themes and
three modes.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Each severity uses its family's roles, legibly, in every preset and scheme | Fill, bar and link equal the family's `-surface`, `-border` and `-text`; title, body and link at least 4.5:1, bar at least 3:1, an outline button's edge at least 3:1 on the tint; no perimeter edge; default, Plain, Material, Metro, light and dark | `tests/notice.spec.js`, three engines | Verified |
| Flow and focus | A `div.notice` 16px after a paragraph, its parts 8px apart; a focused summary shows a solid ring; a summary link moves focus to its field | Same file | Verified |
| `autofocus` on the summary after a load | Focus on the section and `:focus-visible` with the ring in all three engines | `evidence/a11y/matrix.txt` (temporary) | Verified |
| No token added | No `--cirth-notice-*` in any build; the public token reference test passes | `tests/surface-derivation.spec.js` | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| One class and three severity modifiers, valid only combined (`.notice.error`) | Minimal API | No global `.error` or `.success`; the names are the existing role families |
| Neutral notice instead of an "info" severity | UX review | Primary is the link, button and selection colour; a recessed fill is darker than the page in dark |
| The neutral notice on the raised surface | Rendering | Without a fill, a 4px bar under a radius left two faint arcs at the right corners in Chromium full-page captures; the raised level is never darker than the page and keeps link contrast at 6.12:1 or more |
| The title in the heading ink, in every severity | Final UX review | Colouring only a heading title gave two treatments to the same title in one page; an opening `strong` cannot be told from one inside a sentence |
| Roles written per family through a Sass mixin | Repository gate | Custom properties such as `--cirth-notice-surface` are public in Cirth's builds and must be documented as tokens |
| Bar and fill, no perimeter edge | Rendered comparison | The invalid field owns the 1px status edge; a card owns the container edge and shadow |
| Links in the status text role | Contrast measurements | The primary text role drops under 4.5:1 on three status surfaces |
| No role from the class | Prompt; accessibility review | Severity is visual; announcement is behaviour, decided where the message appears |
| Rejected: `aside` as the documented element | CSS review | At the top level it is a complementary landmark |
| Rejected: an icon per severity | Prompt | No icon dependency; text carries the severity |

"The neutral notice on the raised surface" holds. "Bar and fill, no
perimeter edge", the bar it implies, and "the bar stays" in forced colours
were reopened on 2026-11-11 and replaced; see the revision below.

## Acceptance

- [x] `tests/notice.spec.js`: surface, bar, title and link roles per
      severity in light and dark and in the three presets; the neutral
      notice paints the raised fill; `--cirth-surface` rebinds; flow step after a
      paragraph for `div.notice`; focus ring on `tabindex="-1"`; forced
      colours keep the bar; no role is added; nothing in the classless
      builds; three engines.
- [x] Contrast of title, ink, link and an outline button's edge on each
      surface, default and three presets, light and dark.
- [x] A Notice page with a static message, the outcome of an action and an
      error summary linked to invalid fields; Validation and Upgrading link
      to it.

## Migration

| If you | Then |
| --- | --- |
| Already use `class="notice"` for something else | Rename it. A reset has to undo the padding, bar, radius, fill, `--cirth-surface`, the children's margins and the first heading's size |
| Built messages from cards | Replace the card with a `.notice` and a severity; keep your roles |

## Proposed visual refinement, 2026-11-09

Status: **decided 2026-11-09, implementing**: variant D, a quieter fill in
the dark scheme only, written into the contract above. The historical
evidence above stays as it was. See the
Primer audit.

Canonical markup follows content: div for a generic block message, p for
a single paragraph where the pattern supports it, section for a genuinely
structured/titled group such as an error summary. Do not choose aside or
blockquote merely for their appearance. Roles express the intended
announcement, not severity or decoration. Icons use SVG/neutral spans,
not i. See the [markup review](../docs/semantic-markup-review.md).

Compare the current bar/fill treatment with a restrained perimeter and
quieter fill, using Cirth's existing families. The comparison must include
a one-line message, heading/body/recovery, and an error summary in every
preset and scheme. Keep `.notice` neutral by default: the maintainer's
primary-default decision is for badges, not notices.

Before changing defaults, update the main contract with the selected edge,
padding, role mappings and formulas, record rejected alternatives and add
new evidence tied to the candidate artifact. Existing tests assert a bar
and no perimeter: revise them only after that contract is deliberately
changed; do not weaken them to accommodate an unexplained difference.

Constraints retained: native HTML, no automatic announcement, meaningful
severity text, working recovery controls, surface rebinding, visible focus
and contrast of body, title, links and controls. An optional decorative
icon must not add a dependency, an announced duplicate or a fake close
action. No toast API, no new commercial severity families, and no change
to shared palette inputs to make this component quieter.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Current notice source draws an inline-start bar and family fills | Source read for this preparation | `src/components/_notice.scss`, baseline minified CSS `a2bcbbd1…`, 2026-11-09 | Verified |
| A perimeter/quieter treatment will be preferable | Design alternative from the audit | Not yet compared in a new candidate artifact | Reported |
| Native/screen-reader announcements remain correct after refinement | No new AT run in this preparation | Must not be inferred from appearance or axe results | Reported |

Rendered comparison, 2026-11-09: fixture `proto.html`/`proto.css` in the
session scratchpad (temporary) over `dist/cirth.min.css` `a2bcbbd1…` and
its presets, Chromium 149.0.7827.55 (contrast also Firefox 151.0 and WebKit
26.5). A: current; B: perimeter and quieter fill, no bar; C: bar, quieter
fill (55% into the raised level) and a 35% perimeter; D: A in light, C's
fill without perimeter in dark.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The dark tints outweigh the page | Fill against the page 1.68–1.83:1 in dark (A), against 1.10–1.15:1 in light | Prototype, 4 presets × 2 schemes | Verified |
| A quieter fill alone would vanish in light | C's fill measured 1.02–1.07:1 against the page in light | Same | Verified |
| B keeps the forced-colours signal | B has no bar: in forced colours it is a 1px box like a card or a field; it breaks "the bar stays" | CSS and accessibility reviews | Invalid |
| D answers the dark judgement without a perimeter | Dark fill 1.40–1.42:1, text 8.09:1 or more and links 9.36:1 or more; light identical to A; bar unchanged | Prototype, three engines | Verified (prototype) |

Decisions for the refinement: D over C, because C's perimeter was only
needed to keep C's quieter fill visible in light, and D keeps the light
fill; C would also reintroduce the status edge the 2026-11-08 decision
reserves for the invalid field. B rejected (forced colours, and its
neutral notice was identical to a card). The UX review preferred C; this
ruling records the disagreement.

Implementation results, 2026-11-10, over `dist/cirth.min.css` SHA-256 `69b249afce3addb16b1e7c15e0fb9282dab28339fb7df32bacb17bb74726c975`; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5: in
`tests/notice.spec.js` light fills equal the family surface, dark fills are
quieter against the canvas than the family's full tint and above 1.2:1,
every title, body and link 4.5:1 or more, bar 3:1 or more, in four presets
(Verified). Firefox with page colours overridden keeps the 4px bar
(Verified, final fixture capture, temporary). Announcements: not run with
assistive technology (Reported).

Pending acceptance for the refinement:

- [x] Prototypes and final contract precede the implementation.
- [x] Contrast and focus are measured on the new painted surfaces;
      error-summary focus and existing recovery behaviour still work.
- [x] Forced-colours rendering is inspected where available; an emulated
      media match alone is not evidence of real forced-colours painting.
- [x] Notice reference, pattern guidance, tests and migration describe the
      final behaviour without rewriting old evidence as newly verified.

## Revision 2026-11-11: an edge on four sides, no bar

Status: **decided by the maintainer (U1, 2026-11-11), contract above,
implemented locally on 2026-11-11.** Source: the independent audit
(A4) and the post-Primer plan (T2).
The maintainer asked for a lighter fill, a thin edge on all four sides and
no bar, in both schemes, with severities, the neutral default, the
rebound `--cirth-surface`, the error summary's focus and the split between
look and announcement unchanged; not the bar again as the final answer,
not even in forced colours.

Reopened, with what replaces them:

| Was (2026-11-08 and 2026-11-09) | Now |
| --- | --- |
| "a 4px bar on its inline-start edge" | a `--cirth-border-width` edge on four sides |
| light: the family's full `-surface`; dark: 55% of it in the raised level | 40% in light, 30% in dark, in the same level |
| "Bar and fill, no perimeter edge": the invalid field owns the 1px status edge | The notice has a 1px edge in its family; it stays apart from the invalid field by intensity (3.0–4.0:1 against 8.7–11.5:1 on the page), fill, padding and content |
| "In forced colours the fill is dropped by the browser and the bar stays" | A 1px box; severity in the title's words only |
| Print: nothing specific (the bar printed in the status colour) | The print hairline on four sides, links in the print ink |

### Candidates and measurements

Fixtures `docs/audits/2026-11-11/fixtures/notice-variants.html` (A, B, C)
and `notice-candidate.html` (D1–D5), generated by
`docs/audits/2026-11-11/scripts/notice-variants.cjs` and measured by
`scripts/prototypes.cjs` (tasks `notice`, `candidate`, `forced`), over
`dist/cirth.min.css` SHA-256 `3f68716d7b2a86a5603256338ddfaf946ce70943fe3c5a55abace0631f1b1bae`
(the audited artifact) with unlayered prototype rules; default, Plain,
Material and Metro, light and dark; Chromium 149.0.7827.55, Firefox 151.0,
WebKit 26.5. Fill = `color-mix(in oklab, var(--cirth-<f>-surface) P%, var(--cirth-card-background-color))`;
edge = `color-mix(in oklab, var(--cirth-<f>-border) Q%, <fill>)`.

| Candidate | Fill light / dark | Edge light / dark | Result |
| --- | --- | --- | --- |
| A | 40 / 30 | 90 / 60, every family | Every threshold on the page; the error edge in light 6.79–7.32:1 against the invalid field's 8.66–9.39:1 |
| B | 40 / 30 | light 90/80/60, dark 60/55/45 | Light edges 3.30–3.54:1; dark warning inside a card 2.79–2.94:1 |
| C | 60 / 40 | 65 / 50 | Success and warning edges 2.32–2.91:1: under 3:1 |
| D1 | 40 / 30 | light 90/80/60, dark 60 | Dark success inside a card 2.87–3.07:1 |
| D3 | 40 / 30 | light 90/80/60, dark 70 | Every threshold; dark error edge 6.01–6.07:1 |
| **D4 (chosen)** | 40 / 30 | light 90/80/60, dark 70/60/50 | Every threshold below; edges 3.03–4.00:1 on the page and in a card |
| D5 | 40 / 30 | light 90/80/60, dark 70/60/40 | Dark error 2.97–3.07:1, in a card 2.66–2.70:1 |

D4, minimum (or range) over four presets and three engines:

| | Light | Dark |
| --- | --- | --- |
| Fill against the page | 1.00–1.05 | 1.22–1.28 |
| Edge against the page | 3.30–3.54 | 3.49–4.00 |
| Edge against a card it sits in | 3.48–3.70 | 3.03–3.63 |
| Edge against its own fill | 3.16–3.42 | 2.76–3.21 |
| Invalid field's edge against the page | 8.66–9.39 | 10.89–11.45 |
| Title, body | 15.42, 10.10 | 11.23, 9.05 |
| Links, tinted (neutral) | 8.82 (5.56) | 7.42 (6.12) |
| Badges, five variants | 4.85 | 4.68 |
| Outline and secondary outline buttons, edge and text | 5.09 | 5.45 |
| A nested valid field's edge, an invalid one's | 3.46, 8.23 | 3.42, 8.53 |
| A nested button's focus ring on the fill | 5.09 | 5.45 |
| The error summary's ring against the page (and against its own edge) | 5.28 or more in both schemes (1.44–2.27) | |
| Oklab distance, warning to error fill | 0.014–0.017 | 0.015–0.019 |
| Neutral: edge against the page, fill | 1.27–1.62, 1.05–1.08 | 1.41–1.99, 1.10–1.15 |

Every field and outline button inside paints the notice's fill. No
document overflow at 390px and 320px (Chromium). Warning and error fills
are close in dark (Oklab 0.015–0.019): the edge, the links and the words
tell them apart, not the fill.

Neutral notice, two treatments beside a card: on the raised level (D1)
and on the card's band (`--cirth-card-sectioning-background-color`, D2).
D2's fill sits closer to the page than D1's in light (Oklab 0.009–0.015
against 0.018–0.027) and barely leaves a card (0.007–0.012); D1 inside a
card is the card's own fill (0.000), set apart by its edge and padding.
Cards cast no shadow in Cirth (`specs/surface-and-edge-model.md`), so "no
shadow" does not tell a notice from a card; padding (12/16px against
24px), radius (the control radius against 1.5 times it) and the edge role
(separator against container) do.

### Evidence ledger, 2026-11-11

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| D4 meets every threshold of the table above | Measurements as listed | Prototype over `3f68716d…`, three engines, four presets, two schemes | Verified (prototype) |
| A one-percentage edge per scheme brings the error notice close to the invalid field | A: 6.79–7.32:1 against 8.66–9.39:1 in light | Same | Verified (prototype) |
| In Firefox with page colours overridden (`browser.display.document_color_use` 2, light system palette) every notice is a 1px solid box in the text colour on white, no bar | Computed edges `1px solid rgb(0, 0, 0)` on four sides, background white, captures | Firefox 151.0, prototype fixtures | Verified (prototype) |
| The same with a dark user palette | `browser.display.background_color(.dark)`, `foreground_color(.dark)`, `use_system_colors` false and `ui.systemUsesDarkTheme` 1 were set; the page still painted the light palette | Firefox 151.0 under Playwright 1.61.1 | Invalid (the dark palette never applied; not evidence for a dark forced palette) |
| Chromium's `forcedColors: "active"` paints the same box | Emulation matches the media query; computed edges black | Chromium 149 | Reported (emulation, not a Windows Contrast Theme) |
| An outline button's hover text clears 4.5:1 on every fill | Default dark: 3.97:1 (success), 4.01 (warning), 4.06 (error); 3.56:1 on the fill shipped before; 4.50:1 on a card, 3.84:1 in a dialog and in a popover (the overlay level), 5.27:1 on the page; Plain, Material and Metro 6.53:1 or more everywhere | Prototype, three engines, transitions settled; dialog and popover on `dist/cirth.min.css` `590a3420…`, Chromium | Invalid. The button's hover colour (`--cirth-primary-active`) in the default dark scheme falls under 4.5:1 on any level lighter than the raised one, released dialogs and popovers included; a palette role, frozen in this task: residual for its own spec |
| A link in the primary role would be legible on the new fills | `--cirth-primary-text` on every tinted fill: 5.09:1 or more, four presets, two schemes, three engines | `dist/cirth.min.css` `590a3420…` | Verified. The family's text role stays, for one colour family per message (7.42:1 or more) |
| The edge holds 3:1 on the recessed level | Light 2.94–3.15:1 against `--cirth-surface-recessed`, dark 3.69–4.17:1 | Same artifact, three engines, four presets | Invalid in light: not promised (the documentation's demo stage is recessed until the demo explorer moves it to the canvas) |
| Reviews before code | CSS and accessibility reviewers agreed with D and asked for the print rule, flat formulas, a written neutral exemption and more measurements (taken above); the UX reviewer asked for D rendered, the nested dark edges measured (they led from D1 to D4) and a reasoned neutral | Read-only reviewers, 2026-11-11 | Reported |
| Announcements with assistive technology | Not run | | Reported |

### Decisions, 2026-11-11

| Decision | Basis | Rationale |
| --- | --- | --- |
| An edge on four sides, no bar, in both schemes and in forced colours | Maintainer (U1) | The reference banner and Cirth's surface model: an edge is a relation, not a colour block |
| The least 10% step that keeps 3:1 on the page and in a card, per family and scheme | Rendered comparison | One percentage per scheme put light error at 6.8–7.3:1, near the invalid field, and left dark success at 2.87:1 in a card |
| Fill mixed into `--cirth-card-background-color`, as the neutral fill and the dark fill before | Existing contract | The notice sits at the card's level and follows an override of it; a transparent card makes the fills translucent over the page, documented rather than prevented |
| Neutral: raised fill and separator edge | Rendered comparison (D1 against D2) | The card's band is closer to the page in light; a container edge would make it a small card; a 3:1 neutral edge reads as a field |
| Neutral edge exempt from 3:1 | Accessibility review | A non-interactive container; the card's edge is 1.61–2.64:1 too |
| Print hairline and print-ink links | CSS review; print pass | In print the raised level is transparent, so the fill turns translucent and the derived edge falls under full opacity; status text roles are not remapped for paper |
| Padding and radius unchanged | Rendered comparison | 12/16px and the control radius keep the notice smaller than a card |
| Rejected: A, B, C, D1, D3, D5 | Measurements above | |
| Rejected: a forced-colours-only bar | Maintainer (U1) | The bar is not to come back, there either |
| Links stay in the family's text role | Rendered comparison | The primary role now clears 4.5:1 on the lighter fills (5.09:1 or more), so the 2026-11-08 reason is gone; one colour family per message, at 7.42:1 or more, is the reason now |
| Print without the fill as well | Accessibility review | With background graphics printed, the translucent fill would print; `background: none`, as `.badge` does |

Implementation results, 2026-11-11, over `dist/cirth.min.css` SHA-256
`67d013e49c3ac4f9caed578929deb5383b3918390e5da70b83ab81b8aa0f00c5`
(`dist/cirth.css` built with it), built in an isolated copy of the working
tree; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5. Every test below
was first run on `3f68716d…` (the artifact before the revision) and failed
there for the reason it names: 39 of the new notice tests (fill and edge
formulas, no bar, four-sided forced-colours edge, print), then the print
fill on the intermediate `590a3420…`.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Fill and edge equal the formulas, per family and scheme, to one channel; a 1px edge on four sides; no bar | Four presets, two schemes, the page and a card | `tests/notice.spec.js`, three engines | Verified |
| A tinted edge holds 3:1 against the page and the card it sits in, 2.5:1 against its fill, and under half the invalid field's contrast | Same | Same | Verified |
| Title, body and links 4.5:1 or more; nested outline buttons and fields paint the fill and keep a 3:1 edge | Same | Same | Verified |
| In Firefox with page colours overridden every notice is a painted 1px box, edge on four sides and no bar | Pixels read across the middle row and column of each notice | Same, Firefox 151.0, light system palette | Verified |
| Under Chromium's emulation the edge is four-sided | Computed widths and styles | Same, three engines | Reported (emulation; the media query matches, the painting is not Windows') |
| Printed from either scheme: hairline on four sides, no fill, links in the print ink | `emulateMedia({ media: "print" })`, computed styles | Same, three engines | Verified (computed; no PDF was rendered) |
| Scoped build inside `.cirth` only; nothing in the classless builds | Same file | Three engines | Verified |
| Badges unchanged on the new fills | `tests/badge.spec.js` | Three engines | Verified |
| Nothing else moved | Full behavior suite as CI runs it (`--retries=2`): 3,329 passed, 28 skipped, 0 failed, 1 flaky (WebKit, `table-code.spec.js`, passed on retry); `check:a11y`: no new WCAG 2.0–2.2 A/AA violation over 141 pages × 4 themes × 3 modes | Same artifact, isolated copy | Verified |

Acceptance for the revision:

- [x] The contract above, its formulas and the rejected candidates are
      recorded before the implementation.
- [x] `tests/notice.spec.js`: no bar; a 1px edge on four sides; fill and
      edge equal to the formulas per family and scheme; the thresholds of
      the table in four presets and two schemes, three engines; nested
      fields and outline buttons paint the fill; forced colours keep a
      four-sided edge (Firefox with page colours overridden); print paints
      the hairline and print-ink links, without a fill.
- [x] `badge.spec.js` and `docs-boundary` pass on the pages touched.
- [x] Notice page, Patterns (outcomes, form errors, empty states) and
      Upgrading describe the edge, not the bar.
- [ ] An outline button's hover text at 4.5:1 on every level in the
      default dark scheme: open, owned by the button's hover role (see the
      Invalid row above), not by this spec.

## Revision 2026-11-12: a fill that reads, one edge rule, an optional icon

Status: **contract written before the code, implemented locally on
2026-11-12; not landed.** Source: R3 of the audit of 2026-11-12 and
the task brief `docs/prompts/contrast-and-visual-completion.md`, which
reopens the 2026-11-11 formulas and the edge thresholds as design
decisions. The light fill, the 1px edge on four sides, the missing bar,
the neutral default, the rebound `--cirth-surface`, forced colours, print
and the split between look and announcement all stay.

Reopened, with what replaces them:

| Was (2026-11-11) | Now |
| --- | --- |
| Fill: the family's `-surface` 40% (light) / 30% (dark) in the card's level | 75% / 40%. The light fill measured 1.01–1.03:1 against the page, a second attenuation of an already light tint; now 1.05–1.14:1 in every preset. In dark, 40% rather than more keeps an outline or ghost label inside at 4.5:1 on hover (`tests/control-text-contrast.spec.js`) |
| Edge: the family's `-border` mixed into the fill, 90/80/60% (light) and 70/60/50% (dark), the least 10% steps for 3:1 against the page and a card | One step per scheme for every family: 60% in light, 45% in dark. A tint of the family, 1.9–3.5:1 against the page and a card depending on family and preset. The 3:1 floor was a design threshold, not WCAG: the edge repeats what the title says, and with a fill that now reads, a heavier edge only made the notice look like the invalid field (6.4–10.9:1) |
| "Nothing here adds … an icon" | An optional decorative icon, below |
| The status inputs | Moved toward a red and an amber in [default-palette](default-palette.md#revision-2026-11-12-status-inputs-that-read-as-their-family); the notice uses them through the same roles |

### The optional icon

- An inline `svg` that is the notice's **first child** sits in the
  notice's inline-start padding, 1rem square, centred on the first line,
  and the padding grows to make room (16px + 1rem + 12px). Its colour is
  the family's `-border` role (`--cirth-muted-color` on the neutral
  notice); the artwork should paint with `currentColor`.
- The child after it starts the message: no flow margin above it, and a
  heading there is set at the body size, as a first heading is.
- It is decoration: the documented markup is
  `<svg aria-hidden="true" focusable="false" …>`, and the title still
  names the outcome. A notice without one is unchanged. No `i`, no icon
  font, no `::before` artwork that every notice would carry.
- In forced colours the svg's `currentColor` is the system text colour,
  so the icon stays, monochrome, as the words do (an explicit
  `CanvasText` rule: Chromium and WebKit do not force an svg's colour). In
  print it takes the print ink (`src/utilities/_print.scss`).
- Scoped builds: inside `.cirth` only; classless builds: nothing.

### Evidence ledger, 2026-11-12

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The 2026-11-11 fills barely separate from the page in light | Fill against page 1.01 (success), 1.03 (warning), 1.03 (error) in the default theme | `dist/cirth.css` from `8d1f9b35…`, probe of the notice formulas, Chromium 149.0.7827.55, 2026-11-12 | Verified |
| The new formulas, measured | Default light: fill against page 1.08 / 1.10 / 1.12, edge 2.24 / 2.46 / 2.98:1, family link on the fill 8.29 / 8.52 / 11.21:1, icon 3.67 / 4.25 / 5.86:1, body ink ≥ 9.29:1; default dark: fill 1.33 / 1.30 / 1.29, edge about 2.7 / 2.8 / 3.3:1, link ≥ 7.51:1, icon ≥ 4.87:1. Plain, Material and Metro within the same ranges (fill 1.05–1.14 in light), the invalid field's edge 6.44–10.89:1 | Prototype `dist/` with this revision, Chromium 149.0.7827.55, 2026-11-12 | Verified (prototype); re-run on the built artifact in `tests/notice.spec.js` |
| An outline or ghost label inside a notice keeps 4.5:1 with these fills | `tests/control-text-contrast.spec.js` passes in three engines with the dark fill at 40% and the dark active-text floor at 0.40; at 45% and 0.38 one hard accent read 4.46:1 over a success notice in a dialog | Prototype, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 | Verified (prototype) |
| The outline hover residual of 2026-11-11 (row marked Invalid above) | Fixed in the role, not the notice: [accent-text-contrast](accent-text-contrast.md#revision-2026-11-12-the-active-text-role). The Invalid row stays as the record of the check that failed | `tests/control-text-contrast.spec.js`, three engines | Verified |
| The 2026-11-12 contract, as built | `tests/notice.spec.js` (formulas to a channel, fill ≥ 1.04:1 and edge ≥ 1.8:1 on page and card, edge under half the invalid field's, links and body 4.5:1, icon placement LTR and RTL, icon in forced colours and in print) and `tests/control-text-contrast.spec.js` in the full behavior suite on this artifact: 3,477 passed, 28 skipped (prefers-contrast not exposed, engine-specific), 0 failed, 0 flaky; before the change the new assertions fail on `67d013e4…` (10 in Chromium) and the print-icon one on `88c2a18a…` | `dist/cirth.min.css` `445e6242…`, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, 2026-11-12 | Verified |
