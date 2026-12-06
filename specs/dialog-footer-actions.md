# Dialog footer actions on one line

| | |
| --- | --- |
| Issue | None yet: UX/UI audit of 2026-11-05, item A5 (audit) |
| Status | Branch implementation in `392b87aca`; unreleased; 2026-11-14 native card footers of commands (committed in `7dff80b0d`). Dated sections retain their historical implementation and verification state |
| Baseline | `171ac1052420ce7dce08a63606f3aea65d644f13` on `docs/recipes-page`, package `@cirthcss/cirth` 0.17.0, with the local changes of [card collections and the page introduction](card-collections-and-page-intro.md) |
| Breaking | Yes, in layout only: a dialog footer that holds nothing but actions becomes a wrapping flex row |

## Implemented direction, 2026-11-14

Implemented 2026-11-14 in the working tree over `b75dec5cc`, uncommitted:
ordinary cards gain a native command-only footer with start alignment; a
card that is a dialog's child is excluded from it, so this contract is
unchanged (end alignment, block form, inline button margins), checked again
by `tests/card-footer.spec.js`. See [native defaults and API reduction](native-defaults-and-api-reduction.md) (decision 7).

The rules and acceptance below are the earlier candidate, kept as history;
where they differ, the reduction spec owns the current clause. Their
Verified/Reported/Invalid evidence keeps its original scope and artifact.

Current scope, 2026-11-13: The [action bar draft](action-bar.md) is optional composition outside this
contract. Existing dialog action alignment and target sizes remain intact.

Follow-up, 2026-11-08: [natural-width actions](natural-width-actions.md)
adds a public `.actions` line after all, for cards, forms and sections. A
dialog footer counts a direct `.actions` as one of its actions and aligns it
to the end; the decision below still holds for the footer's own layout.

The Modal page documents a dialog footer with a cancel button and a submit
button inside a `form method="dialog"`. The form is a block, so in every
build and engine the submit button sat on its own line under the cancel
button, with no space between the two. After this change a dialog footer
that holds only actions lays them out on one line at the end of the band,
and wraps them with a gap when the line has no room. A footer that also
holds another element, such as a paragraph, keeps the block flow it has
today.

## Contract

After this lands, in every build:

- A dialog's card footer (`dialog > article > footer`) whose direct children
  are all actions (`button`, `[type="submit"]`, `[type="reset"]`,
  `[type="button"]`, `[role="button"]`) or `form` elements is a flex row
  that wraps, aligned to the inline end, with a gap of half the flow knob
  (8px at the default) on both axes. The footer's own members lose their
  flow and inline margins, so the gap alone spaces them; buttons inside a
  form keep their inline margin from one another.
- A footer with any other direct child element (a paragraph, a `small`) is
  unchanged: block flow, text aligned to the end, buttons spaced by their
  inline margin.
- Buttons keep their 44px height, focus and colours; only their position
  changes.

It does **not** promise anything for a footer whose actions sit in a
wrapper element other than `form`, nor for text written directly into the
footer next to its buttons.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The documented footer stacks its actions with no space | Cancel at y 418, Delete at y 462, 0px between them, at 1440, 390 and 320px | The Modal page's snippet over `dist/cirth.min.css` with the card-collections changes, Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 | Verified |
| The same stacking showed in the docs before this work | The staged preview drew Cancel above Delete, touching | First-iteration capture of `/components/modal/`, 2026-11-06 (temporary scratchpad) | Reported |

Implementation results, 2026-11-07, over `dist/cirth.min.css` built from the
working tree in an isolated copy; Chromium 149.0.7827.55, Firefox 151.0,
WebKit 26.5.

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The first rule kept every documented case apart | It did not: an independent review found that it also removed the space between two buttons inside one form, and left a second form's flow margin. A test with two buttons in a form failed (0px apart) | `tests/modal.spec.js`, first implementation | Invalid |
| The documented footer shares a line at the end, also right to left, and wraps apart | One line, at least 7px between the actions, the last at the band's inline end at 1280px, in both directions; labels too long for 320px wrap at least 7px apart; two buttons in one form stay apart; two forms share a line; a footer with a paragraph keeps the block flow. The earlier band-centring test still passes | `tests/modal.spec.js`, three engines | Verified |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| A wrapping flex row only for a footer of actions | Design | The documented pattern works without markup changes; a footer that mixes text and actions keeps its layout |
| Rejected: `display: inline` on the form | Design | Fixes the line, but a wrapped line would still touch the one above |
| Rejected: a new class for action rows | Prompt for this work | The dialog owns its footer; no public API is needed for its own layout |

## Acceptance

- [x] `tests/modal.spec.js`: the documented footer keeps both actions on one
      line at the band's end at 1280px, also right to left, and long labels
      wrap apart at 320px; buttons in one form and two forms behave; a
      footer with a paragraph keeps the block flow; the existing
      band-centring test still passes.
- [x] Behavior, accessibility and the Modal page's copy-path parity pass
      (results in the card-collections spec's final rows and the work plan).

## Migration

| If you | Then |
| --- | --- |
| Styled dialog footer buttons with inline margins | Use `gap` on the footer, or keep a text element in it to keep the block flow |
| Relied on actions stacking in a dialog footer | Set `flex-direction: column` on that footer |
