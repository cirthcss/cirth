# Classless for applications

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 8; maintainer decision of 2026-12-01 |
| Status | Implemented in the working tree, 2026-12-20 and 2026-12-21, uncommitted: the classless builds carry the application defaults of the implemented specs; the editorial layer combines with them; two native defaults close the gaps the UX review found, a close command drawn as the neutral button and a figure that scrolls its table (maintainer, 2026-12-21). Draft of 2026-12-06 |
| Baseline | `a8cb8ff8e` on `docs/recipes-page`, package 0.17.0, with specs 7 and 10 in the working tree; the draft's baseline was `dd2799b1f`, `dist/cirth.classless.min.css` `4ca798d3…04f` |
| Breaking | 💥 Yes, through the other specs: the classless builds take the new density, depth, motion and width. In every build (2026-12-21): a button with `command="close"` or `command="request-close"` is drawn as the neutral button; a `figure` holding a table, and at most its caption, scrolls the table sideways and keeps its cells on one line |
| Related / supersedes | Applies [density and metrics](density-and-metrics.md), [depth and light](depth-and-light.md), [motion system](motion-system.md), [application layout](application-layout.md), [base size](base-size.md) and [application patterns](application-patterns.md) to `src/cirth.classless.scss`; the reading presentation is [editorial layer](editorial-layer.md) |

The classless builds stay and change audience: forms, tables, dialogs,
disclosures and navigation without classes, rather than hand-written text
pages. No module leaves them. They take the application defaults of the
other specs. A classless text page loads `cirth.editorial.css` and puts
`class="editorial"` on `html` or on a region (amended 2026-12-20, design):
the one class such a page uses, as an opt-in in a separate stylesheet; the
classless builds themselves stay without classes (`check:dist`).

## Scope and API review

Outcome: **Native default.** No module is removed.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Remove the editorial modules (`figure`, `blockquote` in typography, `hr`, `section` rhythm) | They style native elements an application also uses (a quote in a comment, a figure in a report); their reading values are tokens the editorial layer restores | Rejected |
| Keep every module; apply the new defaults | The criterion "forms, tables, dialogs and navigation without classes" is expected to hold with the new defaults (see the ledger) | **Chosen** |
| A separate classless editorial build | Doubles the classless matrix | Rejected; amended 2026-12-20: the editorial layer, one stylesheet for every build, combines with the classless builds ([editorial layer](editorial-layer.md), maintainer, 2026-12-18) |
| A confirmation without classes: both actions filled (the classless builds have no `.secondary`; `type="reset"` clears fields and does not close) | UX review, 2026-12-21, `tmp/captures/2026-12-21/spec8/3-question-classless-dialog.png` | **Native default** (maintainer, 2026-12-21): a button that closes a dialog without submitting it, `command="close"` or `command="request-close"`, is the neutral button in every build; the attribute is native state. Rejected: a documented limit |
| A wide table without classes on a narrow screen: it leaves its card and scrolls the page sideways (no `.overflow-auto`) | Same review; `4-question-classless-table.png` at 390 and 320px | **Native default** (maintainer, 2026-12-21): a `figure` holding a table and at most a `figcaption` is the table's scrolling region, its cells on one line, in every build. Rejected: a documented limit |

API cost: none in classes; the classless landmarks follow
`--cirth-container-max-width` (now `100%`).

## Contract

- Both classless builds (`./classless`, `./classless/scoped`) carry every
  application default that does not depend on a class.
- `article` stays the classless card; `details` and `nav` take the new
  navigation and motion; class-only components (`.badge`, `.notice`,
  `.segmented`, `.toolbar`, `.grid`, the three pattern classes of spec 10)
  stay out; spec 10's `kbd`, `select` and popover defaults, and the filter
  form and wide-screen measures of spec 5, apply.
- `body > main` uses the full width, keeps its gutters and its grid
  ([application layout](application-layout.md): the cap becomes `100%`,
  since `none` is not valid inside `minmax()`).
- The editorial preset works with the classless builds. Amended
  2026-12-20 (design): the editorial layer does, `cirth.editorial.css` with
  `class="editorial"`; on `html` the body's landmarks stop at the layer's
  960px measure, on a region that region reads.
- The three inputs of [base size](base-size.md), `--cirth-base-size`,
  `--cirth-spacing` and `--cirth-component-spacing`, are declared on the
  classless roots as on the others (the root and a shadow host; `.cirth`
  in the classless scoped build) (amended 2026-12-20).
- A button with `command="close"` or `command="request-close"` (it closes a
  dialog without submitting it) takes the neutral button's look and focus
  colour in every build, so a confirmation written without classes keeps
  one emphasis; the dialog's own close icon keeps its presentation. Inside
  a joined group (`.group` or `[role="group"]:not(fieldset)`) a neutral
  close command takes the field edge and the secondary group focus colour,
  as `[type="reset"]` and `.secondary` do, while `.danger`, `.contrast`,
  `.outline` and `.ghost` keep their own variants (CSS, accessibility and
  UX reviews, 2026-12-23). The attribute is styled whatever the engine's
  support for commands (added 2026-12-21, maintainer). Known limits
  (2026-12-23): combined with `.outline` or `.ghost` it inherits
  `--cirth-secondary-focus` on its focus ring (as `[type="reset"].outline`
  does); in Metro light, neutral buttons on cards have no border or shadow,
  a pre-existing preset limit.
- A `figure` holding a table and at most a `figcaption`
  (`figure:has(> table):not(:has(> :not(table, figcaption)))`) is that
  table's scrolling region in every build: `overflow-x: auto`, positioned,
  the focus ring on `:focus-visible` (the author adds `tabindex="0"`),
  column headers and row identifiers reading
  `--cirth-table-head-white-space` (`nowrap` in core, `normal` in
  `.editorial` and print, excluding cells holding `code` or `samp`), body
  `td` cells wrapping normally, and the same column minimums as
  `.overflow-auto` (`136px` on cells holding `code` or `samp`,
  `--cirth-table-row-head-min-width` on `tbody th`, 160px in core and
  120px in `.editorial`; amended 2026-12-24, maintainer, Proposal B1).
  Inside an `article` or `.card` with no other body content it
  participates in the table-card layout (zero outer padding, aligned first
  column and `figcaption`, concentric corner cells when no caption or
  figcaption intervenes); in `@media print` it opens to `overflow: visible`,
  `break-inside: auto` and `--cirth-table-head-white-space: normal` (CSS,
  accessibility and UX reviews, 2026-12-23). A caption scrolls with the
  table. A figure with other content (including a direct unrendered child
  such as `script` or `template`, a recorded limit) is not a scroller
  (added 2026-12-21, maintainer).
- What only classes carry stays out: the gaps and column minimums of `.grid`
  and `.row` (`--cirth-grid-*`, `--cirth-row-min-column`) exist only in the
  builds with classes, and so do `.segmented`, `.skeleton`, `.avatar`,
  `.pagination` and the status families on popovers; the keycap, the styled
  select and the neutral popover apply (amended 2026-12-20).

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The classless module list | `src/cirth.classless.scss` with `$enable-classes: false` | Source | Verified by reading |
| The classless landmarks read the cap token | `src/layout/_landmarks.scss` | Source | Verified by reading |
| A classless application screen reads like variant C | Not built | None | Reported (2026-12-06); superseded by the rows below |
| An application screen with no class (a breadcrumb by its exact label, a search form, a table in an article, a form with radios, checkboxes and a switch, a disclosure, a dialog) reads at application density, light and dark, 1440 and 390px | `tmp/captures/2026-12-20/spec8/1-classless-screen.png` | `dist/cirth.classless.css` of the working tree, 2026-12-20, Chromium 149 | Verified (Chromium only) |
| The classless builds declare the three inputs on their roots and carry no `.grid` or `.row` token | `grep` of `dist/cirth.classless.css` and `dist/cirth.classless.scoped.css`: `--cirth-base-size`, `--cirth-spacing`, `--cirth-component-spacing` present; `--cirth-grid-*` and `--cirth-row-min-column` absent | Same build | Verified |
| With `html.editorial` a classless page reads at 16px on 24px, h1 40px, 44px rows, 42px fields, and its body's landmarks stop at 960px (a table 1440px wide without the layer); in the classless scoped build on the `.cirth` root, a sibling root keeps 14px and 32px rows; an `article.editorial` keeps a card's 16px inset in all four builds | `tests/editorial.spec.js`, three new cases and one extended | Same build; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A classless text page with `html.editorial` | `tmp/captures/2026-12-20/spec8/2-classless-editorial.png` | Chromium 149 | Verified (Chromium only) |
| A close command is the neutral button, and a figure scrolls its table inside a 320px page with its cells on one line, a figure with other content not, in the four builds | `tests/classless-applications.spec.js`, 12 cases: all fail on the `a8cb8ff8e` build, all pass after (36 in three engines) | `dist/` of the working tree, 2026-12-21; Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| Verification round of 2026-12-23 (CSS, accessibility, UX): `figure > table` inside `article`/`.card` broke table-card parity, lacked `code`/`samp` and `tbody th` minimums and stayed clipped in `@media print`; `$close-command` in `.group`/`[role="group"]` lost its edge and secondary group focus ring | Reviews of 2026-12-23; each fixed in `_card.scss`, `_table.scss`, `_print.scss`, `_button.scss` and `_group.scss`; `tests/classless-applications.spec.js` expanded to 16 cases per engine (48 passed in three engines), fresh captures `tmp/captures/2026-12-23/spec8/1-classless-screen-verified.png` and `2-classless-defaults-detail.png`, and full `check:behavior` (4395 passed, 67 skipped, 0 failed in 15.2m) with all static, package and docs checks green | Isolated copy of the working tree, 2026-12-23 (`dist/cirth.min.css` `9808b6bc…ae36267`, `dist/cirth.classless.min.css` `0039b94c…4cb268f7`); Chromium 149, Firefox 151, WebKit 26.5 | Verified; fixed |
| Without classes a wide table stays in its card at 390px | It left the card and widened the page at 390 and 320px | `4-question-classless-table.png`, Chromium 149 | Invalid; the figure default since |
| `aria-label="Breadcrumb"` draws no divider in the classless build | The contract matches the exact lowercase label ([localizable breadcrumbs](localizable-breadcrumbs.md)); the first capture's fixture used a capital B | Chromium 149 | Invalid: a fixture error, not a defect |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| No module removed | Design | Native elements serve applications too |
| The editorial layer is the classless text page's one class, in its own stylesheet | Maintainer, 2026-12-18 (the layer); design, 2026-12-20 (its use here) | No second classless matrix, and the screen builds stay class-free |
| A close command is the neutral button, in every build. Rejected: a documented limit; `formmethod="dialog"` as the signal, which a confirming button in a `method="dialog"` form shares | Maintainer, 2026-12-21 | The safe action keeps the lesser emphasis without a class; the attribute says what the button does |
| A figure that holds only a table, and its caption, scrolls the table, in every build. Rejected: a documented limit; `display: block` on the table, which drops its table semantics in WebKit | Maintainer, 2026-12-21 | A wide table must not widen the page (WCAG 1.4.10); the figure is the element that already frames a table |

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| A button with `command="close"` or `command="request-close"` is drawn as the neutral button | Pages whose cancel buttons use the commands; every build | Nothing; to keep a filled one, give it its own colours |
| A `figure` holding a table, and at most its caption, scrolls the table sideways and keeps its cells on one line | Pages that put a table in a figure | Nothing; add `tabindex="0"` to the figure so a keyboard can scroll it |

## Acceptance

- [x] A classless version of the visual target screen (no classes) captured at 1440 and 390px, light and dark, and reviewed (`tmp/captures/2026-12-20/spec8/` reviewed 2026-12-23; regenerated on the built `dist/cirth.classless.css` after the review fixes in `tmp/captures/2026-12-23/spec8/1-classless-screen-verified.png` and `2-classless-defaults-detail.png`).
- [x] `check:exclusion` and `check:prefix` green for both classless builds.
- [x] The classless builds described for applications, with the editorial layer for text pages, in `docs/src/pages/package.md`, "Screen builds" (amended 2026-12-20: the docs have no classless page of their own).
- [x] `tests/editorial.spec.js` covers the classless and classless scoped builds with the layer.
- [x] A confirmation and a wide table without classes: `tests/classless-applications.spec.js` (three engines, four builds).
- [x] The Modal and Table pages show the close command and the scrolling figure (2026-12-23, Phase 4: `docs/src/pages/components/modal.md`, `docs/src/pages/content/table.md` and `docs/src/pages/content/figure.md`).
