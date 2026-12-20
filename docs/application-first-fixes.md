# Independent fixes of the application-first redesign

Fixes that do not wait for the order of the
[application-first specs](../specs/application-first-direction.md). Each one
can land on its own, before or between the specs, with a test that fails
before the fix. The defects that belong to a spec stay in the framework's
section "Defects to fix", under the owning spec.

Status on 2026-12-07:

- **F1, F2, D2, D3: fixed**, each with a test that failed before the fix
  and passes after it, and the related documentation page updated: D2 in
  `0c0cf7310` (`tests/choice-marks.spec.js`), D3 in `c13634626`
  (`tests/nav-stacked.spec.js`), F2 in `207916bcf`
  (`tests/hidden-state.spec.js`), F1 in `a9bf57f1d`
  (`tests/segmented.spec.js`).
- **F3: decided**, the exception stands: equal heights only where the cards
  stand side by side. In one column equal heights align nothing and only
  lengthen the page; the rule and its reason are in the comment of
  `docs/src/styles/style.css` above `.docs-destinations`.
- **X1: deferred**, the longest of the list (spec 11: button rows, the ring
  inside rows, label rows, wrapping, the end-anchored panel and the trigger,
  with right-to-left and 320px tests and a demo).
- **R1 to R3: reported** by the accessibility review of spec 1
  (2026-12-07, by reading the source), not yet reproduced on screen. R1 and
  R2 belong to [navigation and links](../specs/navigation-and-links.md),
  which redraws the current item's bar.

| ID | Fix | Evidence | Contract after the fix | Test | Spec needed |
| --- | --- | --- | --- | --- | --- |
| F1 | `.segmented` shows `aria-invalid` and native invalid states: the visible part of the option (label, chosen surface, track edge) takes the validation tokens that the radio receives today under `opacity: 0` | [Follow-up audit](interaction-and-motion-follow-up-audit.md), F1, three engines | An invalid group reads as invalid on its visible surfaces, with the same tokens as a standalone radio; selection, disabled and focus stay distinct; no error class. `aria-invalid` sits on the radios, as in the audit's probe, not on the `fieldset`, whose group role does not expose it reliably; the color is paired with a message associated with the group; no announcement is promised | Groups whose radios carry `aria-invalid="true"`, `"false"` and none, and native invalid after a submit attempt, in three engines and forced colors | No: the visible feedback is the documented contract |
| F2 | A hidden `embed` with the card class adds no box: Cirth's padding and border do not apply to `embed[hidden]` | Follow-up audit, F2: 50 × 50px in Chromium and WebKit instead of 0 × 0 | `embed[hidden].card` keeps the size the engine gives a hidden embed; the comment and the scope of [native hidden state](../specs/native-hidden-state.md) are corrected | `embed[hidden].card` with a valid SVG resource, four builds, three engines | No: the hidden contract already promises it |
| F3 | Decide the heights of the six overview cards in one column on mobile: equal heights, or an explicit exception | Follow-up audit, F3 | Either equal heights in every layout, or the documented exception | Overview at 390 and 320px in three engines | No: documentation site only |
| D2 | In forced colors a checked and disabled checkbox or radio keeps its mark: inside `forced-colors: active` the disabled mark paints with `GrayText` instead of an author color | Framework spec, D2; `captures/states/current-forced.png` of the [visual target](audits/2026-12-04-visual-target/README.md) | The mark of a checked and disabled control is visible in forced colors, in the system's disabled color | Checked and disabled checkbox and radio in forced colors, Chromium emulation (the only engine the suite emulates forced colours in); manual check in a Windows contrast theme | No: a lost state in forced colors is a bug |
| D3 | In forced colors only the current item of a stacked navigation shows a bar: the transparent inline-start borders of the other links, and the transparent bottom border of the current link, repaint with `Canvas`, as the horizontal navigation already does | Framework spec, D3; `captures/forced/current-forced-1440.png` | One bar, on the current item, in forced colors; the current item's bar keeps its color and does not turn `Canvas` with the others | Stacked navigation in forced colors, Chromium emulation, with the current item's bar checked | No: it aligns the stacked navigation with the horizontal one |
| X1 | Dropdown rows that hold a native button (`li > button`, `li > form > button`) get the presentation of link rows: a full-width row, the row padding, the hover fill, start alignment, nothing of a button's fill, edge, shadow or movement. Every link and button row shows the focus ring inside itself. A dropdown whose rows are commands only takes the button trigger, with `:has()` and no new class (maintainer, 2026-12-07); a dropdown at the end of a toolbar opens from its end from 48rem | The Dropdown page told authors to use native buttons for actions, but only link rows are styled: a button in a row renders as a filled primary button. The visual target styles these rows in its provisional CSS | Link rows and button rows look the same; a button row keeps native button semantics, `form` and `name`/`value`; focus is distinct from hover; a filter dropdown with labels and an "Apply" button keeps its field trigger | Rows with `a`, `button`, `form > button` and `label`; hover, focus, disabled; light and dark; forced colors; 320px with a long command, both directions; the default and scoped builds (the classless builds have no dropdown) | Withdrawn 2026-12-12: the dropdown left the core ([dropdown removal](../specs/dropdown-removal.md)) |
| R1 | In a stacked navigation the focus ring, drawn inside the link (`outline-offset` of minus its width), covers the current item's 2px inline-start bar | Accessibility review of spec 1, `src/components/_nav.scss` (the stacked focus rule and the bar) | A focused current item shows its bar and its ring, distinct from each other | The current item of a stacked navigation focused by keyboard, light, dark and forced colors, three engines | Yes: spec 9 redraws the bar; implemented 2026-12-16 with spec 9 |
| R2 | In forced colors the current item of a navbar is marked by its weight alone, since its bottom edge repaints with `Canvas` | Accessibility review of spec 1, `src/components/_nav.scss`; present before the branch | The current item keeps a mark that is not a color or a weight in forced colors | A navbar's current item in forced colors, Chromium emulation; manual check in a Windows contrast theme | Yes: spec 9, "an edge bar that survives forced colors"; implemented 2026-12-16 with spec 9 |
| R3 | In forced colors a focused checkbox or radio draws its ring at offset 0 against its 2px `CanvasText` band, so the ring and the edge may read as one | Accessibility review of spec 1, `src/forms/_checkbox-radio-switch.scss`; to confirm on screen | Focus on a mark is distinct from its edge in forced colors | Focused checkbox and radio in forced colors, Chromium emulation, and on Windows | Not until it is reproduced |

Notes:

- X1 covers the dropdown component (`details.dropdown`). A styled picker for
  the native `select` (`appearance: base-select`) is an application pattern
  of [application patterns](../specs/application-patterns.md).
- Every fix runs `npm run lint && npm run build && npm run check:dist`, the
  targeted suites in three engines, and updates the related documentation
  page when its behavior is documented.
