# Code in a scrolling table keeps readable lines

| | |
| --- | --- |
| Issue | None yet: UX/UI audit of 2026-11-08, item R4 (audit) |
| Status | Branch implementation in `392b87aca`; unreleased. Dated sections retain their historical implementation and verification state |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0 |
| Breaking | Yes, in layout: in a table that is the direct child of `.overflow-auto`, a cell holding code is at least 8.5rem wide |

`code` breaks anywhere (`overflow-wrap: anywhere`) so a token never widens
a sentence. In a table cell that also lets the column shrink to a single
character: a narrow table shreds an identifier into a column of fragments,
even inside `.overflow-auto`, which exists to let the table scroll instead.
After this change, inside a scroll wrapper, a cell that holds code keeps at
least about twelve characters of a 14px monospace face per line. The table
scrolls sooner, the identifier stays readable. Outside a wrapper nothing
changes, so a table never widens the page because of this.

## Contract

The [table presentation draft](table-presentation.md) retains this minimum.
A scrolling row head that contains code takes the larger minimum, 10rem.
The code-cell selector weighs `(0,1,2)`, above the row-head selector at
`(0,1,1)`, and on the baseline artifact a row head with code measured
136px; an explicit rule at `(0,1,2)` after the code-cell rule now gives
160px in three engines (table presentation, decision 3 and its ledger).

After this lands, in the class builds:

- In `.overflow-auto > table`, a `td` or `th` that contains `code` or `samp`
  has `min-inline-size: 8.5rem`. The selector weighs `(0,1,2)` (`table` and
  `:has(code, samp)` each contribute one type; `:where(td, th)` contributes zero) and sits in
  `@layer cirth`, so any author rule outside the layer wins.
- `code` and `samp` keep `overflow-wrap: anywhere`: an identifier still
  breaks at hyphens and slashes first, and inside a run only when the run is
  longer than its line, so a token of more than about twelve characters
  with neither still breaks inside.
- Tables outside `.overflow-auto`, prose cells without code, `kbd`, and the
  classless builds are unchanged.

It does **not** promise:

- that a table fits. A scroll wrapper may now scroll where it did not;
- short columns for short code. A column of `<code>0</code>` is 8.5rem
  wide; CSS cannot size a minimum to the token;
- anything about prose columns, which still narrow to their longest word
  when the table is wider than its wrapper.

## Evidence ledger

Fixture `/private/tmp/cirth-afr-2026-11-08/fx/current/tables.html`,
`fx/proto/tables.html` (temporary) over `dist/cirth.min.css` SHA-256
`39cd5b36…` (baseline); Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| A scroll wrapper does not stop the shredding | At 320px the identifier cell is 78.8×449px (Chromium), 78.7×497px (Firefox) inside `.overflow-auto` | `fx/current/tables.html`, `tbl-overflow`, `tbl-card` | Verified |
| `break-word` or `nowrap` make the table scroll at 1440px | 1709 and 1882px wide where it fitted 960px | `fx/proto/tables.html`, `t1`, `t2`, three engines | Reported (prototype) |
| An 8.5rem floor leaves 1440px alone and keeps about twelve characters at 390/320px | 1440px: rows 89px (Chromium), 113 (Firefox), 137 (WebKit), as without; 390/320px: code cells 136px, rows 209 instead of 449/497, the table scrolls | `fx/proto/tables.html`, `t6`, three engines | Reported (prototype) |
| A 10rem floor changed 1440px | Rows 89 → 113px in Chromium | `t3` | Reported (prototype) |
| On the documentation's 82 wrapped tables the floor alone matches the site's own rule at 1440px | It does not: 3 tables scroll in both cases, but not the same ones. `/colors/` tables 3 and 4 start scrolling (807 and 733px in 704; seven columns, four of code, and hex values that take 8.5rem), `/package/#0` and `/upgrading/#9` stop. At 390px seven tables start scrolling by 5 to 50px and four stop; no cell with code under 136px, against 79px before | `evidence/doc-tables-before.json` against `evidence/doc-tables-work.json` (temporary), the built rule, Chromium 149.0.7827.55 | Invalid |

Implementation results, 2026-11-08, over `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` built in the isolated
copy `/private/tmp/cirth-afr-2026-11-08/work` (temporary) from the working
tree; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5. The full behavior
suite as CI runs it (`--retries=2`): 3,120 passed, 0 failed, 22 flaky (every
first failure a timeout, under a load average of 23), 18 skipped; `check:a11y`
reports no new WCAG 2.0–2.2 A/AA violation over 129 pages, four themes and
three modes.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| At 320px a code cell in a wrapper keeps 8.5rem and the wrapper scrolls; outside a wrapper unchanged | Cells at least 136px; the bare table's code cell under 136px | `tests/table-code.spec.js`, three engines | Verified |
| At 1280px the wrapped table fits; the region stays reachable by keyboard | No scroll at 1280px; Tab focuses the region and the arrow key scrolls it | Same file | Verified |
| Fixture rows at 1440px are unchanged | 89px (Chromium), 113 (Firefox), 137 (WebKit), as without the rule; at 390/320px code cells 136px and rows 209 instead of 449/497 | `fx/after/tables.html`, three engines | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| A floor on cells with code, only in a scroll wrapper | Measurements; UX criterion | Wrapping alone shreds; refusing to wrap makes wide tables scroll at every width |
| 8.5rem | UX criterion of about twelve characters; three engines | 10rem changed the desktop layout |
| `.overflow-auto > table`, in `content/_table.scss` inside the component markers | CSS review | A direct child only; `.no-cirth` excludes it like other table rules |
| No viewport breakpoint | Library principle | Cirth has none; a breakpoint would miss narrow containers on wide screens |
| The documentation drops its own `break-word` rule | Prompt | The site shows the library's behaviour |
| Rejected: a token for the floor | Minimal API | Author CSS outside the layer overrides it |

## Acceptance

- [x] `tests/table-controls.spec.js` or a new table spec: at 320px a code
      cell in `.overflow-auto > table` is at least 136px; outside a wrapper
      unchanged; `table.controls` and a card unchanged otherwise; prose cell
      with inline code; three engines.
- [x] Before/after of the documentation's tables at 1440 and 390px.
- [x] Table, Overflow auto and Upgrading pages.

## Migration

| If you | Then |
| --- | --- |
| Want the previous shrinking | `.overflow-auto > table :is(td, th) { min-inline-size: 0; }` |
