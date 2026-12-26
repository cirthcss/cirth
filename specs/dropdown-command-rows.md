# Dropdown command rows

| | |
| --- | --- |
| Issue | Independent fix X1 (recorded in [application-first direction](application-first-direction.md#the-specs)); maintainer request of 2026-12-06 |
| Status | Withdrawn, 2026-12-12: the maintainer removed the dropdown ([dropdown removal](dropdown-removal.md)); this Draft of 2026-12-06 is kept as the record of what it proposed |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | 💥 Yes, visually: a native button inside a dropdown row stops rendering as a filled button; a menu of commands only shows a button trigger; row focus rings move inside the row; a dropdown at the end of a toolbar opens from its end. Selector structure: the field trigger rule gains a zero-weight exclusion |
| Related / supersedes | The dropdown component (`src/components/_dropdown.scss`) and its documentation. Independent of the application-first specs: it lands on today's sizes and radii, and follows [density and metrics](density-and-metrics.md) and [nested radii](nested-radii.md) when they land |

The Dropdown page tells authors to keep links as links and use native
buttons for actions, but only link and label rows are styled: a button in a
row renders as a filled primary button. This fix gives button rows the
presentation of link rows, and lets a menu of commands show a button
trigger instead of a field.

## Scope and API review

Outcome: **Native default**, no class. Classes builds only: `.dropdown`
does not exist in the classless builds.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Style `li > button` and `li > form > button` like a link row | The documented markup gets the documented look | **Chosen** |
| A `.menu` class | One more opt-in for a case the native structure identifies | Rejected |
| A button trigger when the rows hold commands only (`:has()`, at the floor) | Derived from the native structure; a filter dropdown with labels and one "Apply" button keeps its field | **Chosen** |
| A button trigger when any row holds a button | A filter dropdown with one action row would change look | Rejected |
| The existing `summary[role="button"]` path | Puts presentation in an ARIA role; the documentation advises against `role="button"` on a `summary` | Not recommended; it stays as published |
| ARIA menu roles | Need a script | Out of scope |

## Contract

### Button rows

A native `button` (any type, with `form`, `name`, `value`) that is a child
of a dropdown row, or of a `form` that is a child of a row, takes the
presentation of a link row and nothing of a button's:

- full width, the row padding, start alignment, regular weight, the
  dropdown text color, the row radius;
- no fill, edge, shadow, background image, hover lift or press offset,
  whichever the button default carries when this lands;
- hover takes the hover fill; `:disabled` takes the disabled color and no
  hover fill.

### Focus

Link and button rows show the library's focus ring on `:focus-visible`,
drawn inside the row (`outline-offset` minus its width) so the list never
clips it; the fill is an extra signal, not the focus indicator. Focus and
hover are distinct at the same moment. A label row does not take focus:
the control inside it keeps its own ring, and the row adds none.

### Width and position

A row's label wraps instead of overflowing once the panel reaches the
viewport's width less 32px; until then rows keep one line. A dropdown
that is the last item of a `.toolbar`:

- from 48rem, opens its panel from its inline end (`inset-inline: auto
  0`), as variant C does for its actions menu;
- under 48rem, takes the full line, as in variant C, and opens its panel
  from its inline start, so the panel stays between 16px from either edge.

Not promised: a trigger elsewhere near the inline end of a narrow screen
can open its panel past the edge; anchor positioning, which could flip it,
is above the floor.

### Trigger

A **menu of commands** is a dropdown whose rows hold buttons and no link,
label or field:
`details.dropdown:has(> summary + ul > li > :is(button, form)):not(:has(> summary + ul > li > :is(a, label, input, select)))`.

- The field rule (`details.dropdown > summary:not([role])`, and its
  variant inside `nav`) excludes menus of commands with a zero-weight
  `:not(:where(…))`, so its weight does not change.
- The `summary` of a menu of commands joins the selector list of the
  neutral button rule (`.secondary`), at that rule's weight; it does not
  join `$button-like-selector`, so the flow and `.group` do not change.
- It keeps its chevron and its natural width (the full line at the end of
  a toolbar under 48rem); open, it keeps the pressed look of the neutral
  button; on hover it takes level 2 without rising, because it anchors the
  panel.

Every other dropdown keeps the field presentation.

### Behavior

Semantics stay native: the summary toggles the disclosure, buttons submit
or act, links navigate. Closing the menu after a command and acting on it
belong to the application; a `button type="button"` does nothing without a
script. The Dropdown page shows commands that work without one (buttons
that submit a `form`), or says that a demo command is inert.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The documentation asks for native buttons for actions | "Keep links as links and use native buttons for actions" | `docs/src/pages/components/dropdown.md` | Verified by reading |
| Only link and label rows are styled; link rows share one fill for hover, focus, active and current | `li a` and `li label` rules | `src/components/_dropdown.scss` | Verified by reading |
| `summary[role="button"]` is drawn as a button and excluded from the field trigger | `$button-like-selector` in `src/_config.scss`; `summary:not([role])` in `_dropdown.scss` | Source | Verified by reading |
| The documentation advises against `role="button"` on an ordinary `summary` | `docs/src/pages/components/accordion.md` | Source | Verified by reading |
| Button rows like link rows, 32px (44px coarse), radius 4.67px | Target provisional CSS, sizes of specs 1 and 2, `measures.json` of 2026-12-05 | Chromium 149 | Verified (Chromium only), for the target's sizes |
| An end-anchored panel under a 100px trigger at the end of a toolbar starts near x −42 at 390px | Arithmetic on `measures.json` by the visual audit, 2026-12-06; C avoids it by anchoring at the end only from 48rem and by a full-width trigger below | None | Reported |
| The field rule weighs (0,2,2), and (0,2,3) inside `nav`; the proposed trigger selector alone would lose to it | `src/components/_dropdown.scss` | Source | Verified by reading |
| The panel is anchored with `inset-inline-start: 0`; variant C opens its actions menu from the end by an id rule | `src/components/_dropdown.scss`; `#bulk-menu` in `app.css` | Source and target | Verified by reading |
| The trigger, the inside ring, `form > button` rows, wrapping and the end-anchored panel at 320px | Not built | None | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Button rows look like link rows | Maintainer, 2026-12-06 | The documented markup gets the documented look |
| The trigger follows a menu of commands only. Rejected: any button row; `summary[role="button"]` | Proposed after the CSS review, 2026-12-06, and AGENTS.md (no presentation in ARIA roles); confirmed by the maintainer, 2026-12-07 | The look follows the native structure without changing filter dropdowns |
| The ring stays the focus indicator, inside the row | Accessibility review, 2026-12-06 | A fill shared with hover does not show which row has focus |
| The trigger's look from the neutral button rule, with a zero-weight exclusion from the field rule. Rejected: a heavier trigger selector; adding `summary` to `$button-like-selector` | CSS review, 2026-12-06 | No weight race with the field rule; flow and groups unchanged |
| A dropdown at the end of a toolbar opens from its end from 48rem, and takes the line and opens from its start below | Accessibility review and visual audit, 2026-12-06; variant C | The common case of an actions menu stays in the viewport without an id rule |

## Acceptance

- [ ] Rows with `a`, `button`, `form > button` and `label` look the same; hover, focus, disabled; focus distinct from hover at once; light, dark, forced colors; the default and scoped builds (`tests/dropdown.spec.js`, updated).
- [ ] The trigger changes only for a menu of commands, in a toolbar and in `nav details.dropdown`; a filter dropdown with an "Apply" button keeps its field; the trigger keeps its chevron and does not rise.
- [ ] 320px with a long command and with the trigger at the end of a toolbar, left to right and right to left: no overflow.
- [ ] The Dropdown page shows a menu of commands.

## Migration

| Change | Who | What to do |
| --- | --- | --- |
| Buttons in dropdown rows lose their fill | Authors who wanted filled buttons there | Move the button outside the list |
| A menu of commands shows a button trigger | Everyone, visually | Nothing |
