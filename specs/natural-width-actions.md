# A line of actions at their natural width

| | |
| --- | --- |
| Issue | None yet: UX/UI audit of 2026-11-08, item R1 (audit); open question 2 of [card collections](card-collections-and-page-intro.md) |
| Status | Branch implementation in `392b87aca`; unreleased; 2026-11-14 native card footers of commands (committed in `7dff80b0d`). Dated sections retain their historical implementation and verification state |
| Baseline | `aa3c8e988869be04d39fc0b4116fe295cc2b07db` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0, with the uncommitted suspension of the CRUD example (no `src/` change) |
| Breaking | Yes, narrowly: a new class; an element that already carries `class="actions"` in a class build becomes a wrapping flex row (table cells excepted). A dialog footer that holds an `.actions` element becomes a flex row at the end of the band |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted:
a card footer of commands only (buttons, links, forms of commands) is laid
out as this line without the class, from the inline start; dialogs keep
their own end-aligned footer. `.actions` and `.group` keep their distinct
contracts. Open question 1 is closed by [native defaults and API reduction](native-defaults-and-api-reduction.md) (decision 7).

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Current scope, 2026-11-13: The [action bar draft](action-bar.md) reuses `.actions` within start/end
groups; it does not add justification or group ownership to `.actions` itself.

Buttons written in a paragraph wrap with no space between lines, and the
only alternative Cirth offered, `.row`, makes every action as wide as its
share of the line and stacks them in a narrow card. This adds `.actions`: a
line of buttons and links that keep their own width, sit 8px apart on both
axes and wrap without touching. `.row` stays the extended or stacked
arrangement for a line that should fill.

## Contract

After this lands, in the class builds (default and scoped):

- `.actions` on any element other than `td` or `th` is a flex row that wraps,
  with its items centred on the cross axis and a gap of half the flow knob on
  both axes (`calc(var(--cirth-spacing) * 0.5)`, 8px at the default), the
  same value as a dialog footer's gap.
- Its direct children keep their own width (`flex: none` is not set; the
  default `0 1 auto` lets a child shrink to its longest word, and a button's
  `max-width: 100%` keeps a long label inside the line) and lose their
  margins, so the gap alone spaces them.
- A direct link that is not styled as a button (`a:not([role="button"])`) is
  an inline flex box at least as tall as a control (`2.75rem`, the 44px
  floor), centred, so a tertiary link in the line keeps an ordinary target.
- Items are laid out in document order from the inline start. Cirth sets no
  `order` and no reversal: the order a keyboard reaches them is the order
  they are read. Alignment to the end is the dialog footer's (below) or the
  author's (`justify-content: flex-end`).
- `.actions` is a block of the flow (`content/_flow.scss`), like `.row`, so a
  `div.actions` after a paragraph or a field takes the element step.
- In a dialog footer (`dialog > article > footer`), a direct `.actions`
  counts as an action member: a footer of actions, forms and `.actions`
  elements is the flex row of [dialog footer actions](dialog-footer-actions.md),
  and a direct `.actions` inside a dialog footer is aligned to the end. The
  footer's inline margin between buttons does not apply inside `.actions`.
- A `footer.actions` in a card keeps the band: the class adds the row, the
  card keeps the footer's bleed, padding, separator and its place on the
  bottom edge of a card in a `.grid`.
- Nothing in the classless builds.

It does **not** promise:

- that the items share a line. They wrap when the line has no room;
- equal widths or a full-width stacked layout. That is `.row`;
- any styling of the buttons themselves: emphasis comes from the existing
  variants (default, `.secondary`, `.ghost`, a link);
- anything on `td.actions` or `th.actions`, a common class name for a table's
  action column, which stays a table cell.

## Evidence ledger

Fixtures: `/private/tmp/cirth-afr-2026-11-08/fx/current/actions.html` and
`fx/proto/actions.html` (temporary), over `dist/cirth.min.css` SHA-256
`39cd5b36244844c2502f3747bafb47d50a84d71e0e760aebd537fbd873e626e2` built
from the baseline in an isolated copy; Chromium 149.0.7827.55, 1440/390/320
× 900, light and dark.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Buttons in a paragraph wrap with 0px between lines | Three Italian labels at 390px: three lines, 0px apart; a 309px card's footer with "Promuovi in produzione" and "Vedi le modifiche": two lines, 0px apart at every width; the Card page's 309px card with two short labels at 320px: 0px | `fx/current/actions.html`, cases `p-it`, `card-it`, `card-p` | Verified |
| `.row` fills or stacks | Submit and Cancel 280px each in a 36rem form at 1440px; 472/472px in a 960px line; in a 309px card one per line, 16px apart, the footer 137 of 291px (47%) | Same, cases `form-row`, `row-2`, `card-row` | Verified |
| An 8px gap, natural widths, reads as one line of actions | Prototype `act-a`: 136.8/85px at 1440px, wrapped lines 8px apart at 390/320px, the 309px card's footer 77 of 232px (33%); compared with 12 and 16px | `fx/proto/actions.html`, unlayered `<style>`: a prototype, not the built rule | Reported |
| The UX review chose 8px, natural width, start alignment | Rendered comparison; ghost only last; one secondary treatment per line | UX review of the prototypes, 2026-11-08 | Reported |
| A dialog footer with a `p.actions` would double the space and lose the end alignment | Read from `src/components/_modal.scss`: the footer's button margin rule (0,2,3) outweighs `.actions > *`; a `p` is not a footer member, so the footer stays a block | CSS review, 2026-11-08; not rendered | Reported |
| `div.actions` after a paragraph would touch it | `div` is not a flow block (`content/_flow.scss`) | Same review; not rendered | Reported |

Implementation results, 2026-11-08, over `dist/cirth.min.css` SHA-256 `a2bcbbd18b1ddb42112022f7e2033dac4ddc80074a9d2b39a0791096b355d20b` built in the isolated
copy `/private/tmp/cirth-afr-2026-11-08/work` (temporary) from the working
tree; Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5. The full behavior
suite as CI runs it (`--retries=2`): 3,120 passed, 0 failed, 22 flaky (every
first failure a timeout, under a load average of 23), 18 skipped; `check:a11y`
reports no new WCAG 2.0–2.2 A/AA violation over 129 pages, four themes and
three modes.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| Natural widths, 8px on both axes, in the class builds | 1, 2 and 3 actions as wide as in a paragraph and 8px apart; three Italian labels in 288px on three lines 8px apart; right to left from the inline start | `tests/actions.spec.js`, default and scoped builds, three engines | Verified |
| A link in the line is a 44px target, still a link | Height at least 44px, centred within 1px of the buttons, underline kept | Same file | Verified |
| `td.actions` stays a cell; `div.actions` takes the element step; `footer.actions` keeps the band on a grid card's bottom edge | `table-cell`; 16px after a paragraph; band within 1.5px of the card's bottom and sides, 8px between its buttons | Same file | Verified |
| Form behaviour is unchanged | Enter submits through the form's own submit; an associated submit outside the form is blocked by validation, then submits its form | Same file | Verified |
| Dialog footers | A footer holding a `div.actions` with a `method="dialog"` form, and a `footer.actions`: one line at the end, 8px apart, also right to left; the form closes the dialog with its value | `tests/modal.spec.js` | Verified |
| The Card page's 309px card | Footer 77 of 208px at 1440 and 390px (137 of 291px with `.row` before); at 320px the 288px card wraps its two buttons 8px apart (footer 129px) | `fx/after/actions.html`, case `a-card`, three engines, measured over the earlier artifact `32bccbb9…`; the `.actions` rules did not change after it | Verified |
| Text spacing (WCAG 1.4.12) and 200%/400% zoom equivalents | No clipped button or link and no document overflow at 640 and 320px | `evidence/a11y/matrix.txt` (temporary), three engines | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| A new class, not a change to `.row` or `.group` | Prompt; [grid-and-row](grid-and-row.md) | `.row` fills by contract and `.group` joins a field and its button; actions need neither |
| Gap `calc(var(--cirth-spacing) * 0.5)` on both axes | Rendered comparison; existing contract | The dialog footer's value; 16px separated wrapped lines like two groups. The expression, not `--cirth-flow-line`, so the two stay equal if a theme redefines one flow step |
| Natural width, start aligned, document order | Design; accessibility review | Visual order equals reading and tab order; an end-aligned line is a dialog convention, kept there |
| Links in the line get the control height | Accessibility review | A text link beside 44px buttons would otherwise be a 24px target |
| Excluding `td` and `th` | CSS review | `class="actions"` on an action column is common; a flex cell breaks the table |
| Rejected: one class per alignment (`.actions-end`) | Minimal API | One declaration in author CSS; the dialog already aligns its own |
| Rejected: `flex: 1` when wrapped | Design | CSS cannot tell a wrapped line; growing always makes it `.row` |

## Acceptance

- [x] `tests/actions.spec.js`: in the default and scoped builds, 1, 2 and 3
      actions keep their widths and share a line; wrapped lines are 8px
      apart at 288px with Italian labels; a link in the line is at least
      44px tall; `td.actions` stays a table cell; nothing in the classless
      builds; right to left; three engines.
- [x] Same file: `div.actions` after a paragraph takes the element step;
      `footer.actions` in a `.grid` keeps the band on the bottom edge.
- [x] `tests/modal.spec.js`: a footer with `.actions` (with a
      `method="dialog"` form inside it) and a `footer.actions` are one line
      at the end, 8px between actions, also right to left.
- [x] Form behaviour (`tests/actions.spec.js`, `tests/modal.spec.js`): Enter
      submits through the form's own submit button; a submit associated with
      `form="id"` outside the form validates and submits it; a dialog footer
      form closes the dialog with its value.
- [x] Actions (new), Row, Button, Card, Modal and Upgrading pages describe
      the pattern.

## Migration

| If you | Then |
| --- | --- |
| Already use `class="actions"` on a non-cell element for something else | Rename it. `display: block` alone leaves the children's margins at zero and a direct link at 44px |
| Put actions in a paragraph or a `.row` to space them | Use `.actions` for natural widths; keep `.row` when the line should fill |
| Spaced dialog footer buttons inside a wrapper element | Use `.actions` for the wrapper, or keep a non-action element in the footer for the block flow |

## Open questions

1. Whether a card footer should infer action layout from its content.
   Originally deferred because footers can hold state or text. Direction
   resolved 2026-11-14: the reduction draft selects a bounded command-only
   native default and preserves normal flow for mixed content. It remains
   unimplemented and needs the draft's rendered acceptance.

## Note, 2026-11-09: the element the documentation teaches

No change to the contract above. The documentation now writes a line of
actions on a `div` (or a card's `footer` that holds only actions), not on
a `p`: a row of buttons is not a paragraph, and `role="group"` on a `p`
would only mask the choice ([markup review](../docs/semantic-markup-review.md)).
A `p.actions` is still drawn exactly as before.

