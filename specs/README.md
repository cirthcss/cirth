# Specs

A spec is the durable record of one behavior-changing change: what Cirth
promises after it lands, how that was verified, and what was decided along the
way.

It is written **before** the implementation and kept **after** the merge. A
spec that only appears at review time has already lost most of its value,
because the decisions it would have shaped were taken without it.

## When a spec is required

Write one when the change alters what a consumer can observe in the published
artifact:

- a public custom property or class is renamed, removed, or changes meaning;
- cascade behavior, specificity, or selector structure changes;
- the browser floor moves, or a feature is adopted that sits near it;
- a default changes, so existing markup renders differently;
- anything carrying the `💥 breaking change` label.

## When a spec is not required

Most work. Do not write one for a bug fix whose contract is already obvious, a
documentation change, tooling, dependency bumps, test coverage, or visual
polish that leaves the public surface alone.

If you are unsure, the question is not "is this important?" but "could a
consumer be surprised after upgrading?" Only the second one asks for a spec.

## Scope and API review

Cirth is moving to **application interfaces**: internal tools,
administration panels, MVPs, and screens written by backend developers and
AI agents who will not design them. Its direction is **good defaults for
native HTML, few composition primitives, small utilities for frequent
needs, and recipes for application patterns**. The draft
[application-first direction](application-first-direction.md) lists the
specs that will bring the defaults to application density and move
editorial presentation to an opt-in layer; until each is implemented, the
current defaults and their specs remain the contract. Apply the direction
to every new assessment, bug fix, feature, refactor and
documentation/example change. This includes unreleased implementations:
existing branch code is evidence of a candidate, not proof that its API
belongs in the core.

Draw the use cases of a new proposal from application screens: forms,
dense tables, dialogs, menus, navigation and their states. A new pattern
that only a document or a marketing page needs is a recipe or belongs to
the editorial layer, not a core default. Existing defaults change only through their
specs.

A new public class or token must solve a **demonstrated general need**.
Neither a missing equivalent HTML element, a different visual effect, one
application's preference nor a passing test suite establishes that need
alone. Name concrete use cases and the evidence for their generality.
Maintainer requirements and issue reports may supply that context, but
record them as Reported until reproduced. Multiple engines, presets or
viewports of one fixture demonstrate resilience rather than independent
use cases.

The goal is a useful HTML-only authoring path with a bounded class vocabulary.
Small utilities are legitimate when they cover frequent needs that native
markup cannot express. Evaluate frequency, clarity, independent responsibility,
CSS repetition avoided and composition/compatibility costs. `.truncate` and
`.full-line` are retained examples. A few equivalent CSS declarations are not
sufficient evidence for removing a utility. A new helper still needs evidence
of general usefulness. Recipes suit contextual application patterns; they
are not a replacement for every recurring primitive. Do not optimize class
counts or variant counts independently of useful authoring choices lost.

Choose the smallest suitable outcome, in this order:

1. **Native default.** Correct native markup or the default styling when the
   intended anatomy is recognizable and the change has safe, explicit bounds.
   State how mixed content and unrelated native elements remain intact.
2. **Existing primitive.** Reuse a small established composition contract.
   Different implementations do not automatically justify different APIs;
   check actual responsibilities and composition costs.
3. **Recipe or application CSS.** Keep product layout, business state,
   application chrome and uncommon visual treatments with the application.
   Compare the repeated author CSS burden with a focused reusable primitive
   or utility; the recipe is not automatically the smaller user API.
   A recipe may include its own clearly identified CSS and behavior, with
   no external design-system dependency or hidden site-only implementation.
4. **Justified core extension.** Add only the smallest general contract
   whose native, existing-primitive and recipe alternatives have demonstrated
   gaps. Describe the classes, tokens, selectors, states, combinations,
   build boundaries, compatibility, test and documentation costs it adds.
5. **Out of scope.** Say what belongs to the browser or application when
   Cirth cannot supply a sound CSS contract.

Use one opt-in per responsibility and native state as the source of truth.
Avoid duplicate container/child gates and aliases for the same intent.
Do not replace classes with arbitrary `data-*`, accessible-name matching,
ARIA roles or inappropriate semantic elements merely to lower their count.
Do not add variants or escape classes to work around a defective default.
A small class count is not a substitute for a small responsibility surface.

Record the outcome and alternatives in the spec when the change requires
one, using the template's Scope section. For work that needs no spec, a
brief issue/PR or task report is enough. This review creates neither an
extra spec for ordinary maintenance nor a new permission checkpoint.

Policy adoption does not remove working or published API. API reductions
need an explicit behavior contract, migration and verification.
[Native defaults and API reduction](native-defaults-and-api-reduction.md)
records such a reduction, implemented on this branch; historical ledgers
remain evidence of their named baseline.

## What a spec is not

| | |
| --- | --- |
| `HANDOFF.md` | Gitignored, transient, one branch. The *current status* of work in flight. A spec is tracked, durable, and survives the branch. |
| `docs/*.md` records | Narrative records of a body of work, written as it happened. A spec is the contract and its evidence for one change. |
| A pull request description | Review-time summary. It is not read again a year later, and it cannot be updated once the branch is gone. |
| `docs/src/pages/**` | Consumer-facing documentation. A spec is written for whoever maintains Cirth, including the person who wrote it. |

## Reading the current contract

A baseline and its evidence describe that artifact, not the current working
tree. `Landed on develop` in older files records an integration event, not a
claim about today's branch or a published version. `Branch implementation`
means committed locally and still unreleased. `Draft` means a proposal with
no implementation in this change; unchecked acceptance remains work to do.
Withdrawn contracts stay available for their decisions and invalid evidence.

Where a file contains dated revisions, its latest **implemented** revision
owns the changed clauses. Earlier text and measurements are historical.
A draft can name what it will supersede, but does not override current source
or turn its own acceptance into a completed check. Record implementation
commit and publication separately instead of using package.json's unchanged
version as proof that a branch change has shipped.

Specs define Cirth through its own semantics, tokens, classes, source and
native HTML examples. External design systems, comparison screenshots,
competitor palettes and copied component implementations are not a contract
or an implementation prerequisite. A spec states every formula as Cirth's
own and names no external design system, library or product as its
inspiration; it copies no third-party code. A visual target that the maintainer has approved,
built on Cirth's artifact with separately identified provisional CSS, may
serve as acceptance; its provisional CSS is not a contract until a spec
adopts it. Preset names such as `material` and `metro` remain Cirth public
API names; their specs define local token choices.
Platform standards, build/test tools and measurements of Cirth's own hosted
artifacts may still identify the format or environment being checked.
Optional font names in existing preset stacks require no download: the
system fallback is part of their loading contract.

### Contract ownership and precedence

[Native defaults and API reduction](native-defaults-and-api-reduction.md)
owns the reduced table and action surface since its implementation on
2026-11-14 (committed in `7dff80b0d`, unreleased). Where it revises a clause of a
contract below, its clause is current; the earlier text and evidence stay
as history.

| Area | Owner and scope |
| --- | --- |
| Surface grammar | [Surface and edge model](surface-and-edge-model.md); numerical depth tuning is superseded by [surface depth](surface-depth.md) |
| Palette and text | [Default palette](default-palette.md), including its 2026-11-12 status revision; [accent text contrast](accent-text-contrast.md) owns later accent-text formulas |
| Content type | [Typographic roles](typographic-roles.md); [default theme refresh](default-theme-refresh.md) replaces its fluid content heading ladder; the 2026-11-12 table-head revision is explicit |
| Cards | [Component rhythm](component-rhythm-and-card-composition.md) owns insets/media; [collections](card-collections-and-page-intro.md) owns grid/footer and page-intro relations; [neutral cards](neutral-card-container.md) owns semantic class parity; [interactive card links](interactive-card-links.md) owns `a.card[href]` |
| Tables | [Editorial tables and card composition](table-presentation.md) owns the base rhythm, terminal rules and table-card body; [native defaults and API reduction](native-defaults-and-api-reduction.md) owns control cells, `.numeric`, the table card's band insets, the gate-free `.sort` and `.selection`, the compact boundary and the sticky recipe; [code cells](table-code-cells.md) retains its minimum; [sortable](sortable-table-headers.md) and [selected](selected-table-rows.md) keep their remaining clauses; [compact](compact-tables.md) is withdrawn (row height token). [Framed tables](framed-data-tables.md), [sticky heads](sticky-table-headers.md) and the [controls](table-controls.md) opt-in are history |
| Action layouts | [Natural-width actions](natural-width-actions.md) and [dialog footers](dialog-footer-actions.md) remain; card footers of commands and the layout-only `.toolbar` are in [native defaults and API reduction](native-defaults-and-api-reduction.md), with [action bar](action-bar.md) as their history |
| Choices | [Choice marks](choice-marks.md) owns input state/shape; [segmented radio](segmented-radio.md) owns native option semantics; [row or column](segmented-row-or-column.md) replaces its old wrapping behavior; [choice presentation and motion](choice-presentation-and-motion.md) owns the segmented track and selection, the row thresholds and switch motion and forced colours |
| Buttons and links | [Control emphasis](control-emphasis.md) and [default theme refresh](default-theme-refresh.md) own the button treatments; [button-like links](button-like-links.md) owns `a.button[href]` |
| Hidden state | [Native hidden state](native-hidden-state.md) owns the enforcement of `hidden` and until-found inside the layer |
| Notices | [Page notices](page-notices.md), 2026-11-12 revision; earlier bar/tint designs are historical |
| Print | [Print in main builds](print-in-main-build.md) replaces the separate sheets; [visibility utilities](print-visibility.md) remain in main builds |
| Withdrawn grid proposal | [Full-span grid item](grid-span-full.md) is superseded by [grid and row](grid-and-row.md) |

### Spec index

Status below describes the recorded contract, not a new browser verification.
For a file with unreleased revisions, consult its header and dated ledgers.

| Spec | State / next owner |
| --- | --- |
| [Accent token roles](accent-token-roles.md) | Implemented |
| [Accent text contrast](accent-text-contrast.md) | Released base; branch revision `392b87aca` |
| [Application-first direction](application-first-direction.md) | Draft, 2026-12-04; framework of the eleven specs below, implements nothing by itself |
| [Density and metrics](density-and-metrics.md) | Branch implementation `3db785afa`, unreleased; application-first spec 1 |
| [Nested radii](nested-radii.md) | Branch implementation `3db785afa`, unreleased; application-first spec 2 |
| [Depth and light](depth-and-light.md) | Branch implementation `3db785afa`, unreleased; application-first spec 3 |
| [Motion system](motion-system.md) | Branch implementation `3db785afa`, unreleased; application-first spec 4 |
| [Application layout](application-layout.md) | Branch implementation `a8cb8ff8e`, unreleased; application-first spec 5 |
| [Editorial layer](editorial-layer.md) | Branch implementation `a8cb8ff8e`, unreleased; application-first spec 6, a class in an opt-in stylesheet |
| [Application presets](application-presets.md) | Implemented in the working tree, 2026-12-20, uncommitted; application-first spec 7: Plain removed, Material as close to its own design language as the existing tokens allow |
| [Classless for applications](classless-applications.md) | Implemented in the working tree, 2026-12-20, uncommitted; application-first spec 8; the editorial layer combines with the classless builds; Modal and Table docs updated 2026-12-23 |
| [Navigation and links](navigation-and-links.md) | Branch implementation `a8cb8ff8e`, unreleased; application-first spec 9 |
| [Base size](base-size.md) | Branch implementation `a8cb8ff8e`, unreleased; maintainer decision, under application-first specs 1 and 6 |
| [Application patterns](application-patterns.md) | Implemented in the working tree, 2026-12-20, uncommitted; application-first spec 10; component pages and empty-state recipe published 2026-12-23; live screen-reader verification of announcements remains open |
| [Dropdown command rows](dropdown-command-rows.md) | Withdrawn 2026-12-12: the dropdown left the core |
| [Dropdown removal](dropdown-removal.md) | Branch implementation `a8cb8ff8e`, unreleased; maintainer decision |
| [Brotli sidecars](brotli-sidecars.md) | Withdrawn before shipping |
| [Card collections and page intro](card-collections-and-page-intro.md) | Branch implementation `392b87aca` |
| [Cascade layer](cascade-layer.md) | Released v0.16.0 |
| [Choice marks](choice-marks.md) | Implemented base; branch refinement `392b87aca` |
| [Component exclusion](component-exclusion.md) | Released v0.16.0 |
| [Component rhythm and card composition](component-rhythm-and-card-composition.md) | Branch implementation `392b87aca`; historical visual gate remains open |
| [Container-owned flow](container-owned-flow.md) | Implemented base; later relations in card collections |
| [Control emphasis](control-emphasis.md) | Implemented |
| [Dark elevation shadow](dark-elevation-shadow.md) | Implemented; depth tuning in surface depth |
| [Default palette](default-palette.md) | Implemented base; branch revision `392b87aca` |
| [Default theme refresh](default-theme-refresh.md) | Implemented; local heading/radius/motion contract |
| [Dialog footer actions](dialog-footer-actions.md) | Branch implementation `392b87aca` |
| [Fill labels](fill-labels.md) | Implemented |
| [Framed data tables](framed-data-tables.md) | Branch implementation `392b87aca`; removed before release 2026-11-14 |
| [Grid and row](grid-and-row.md) | Released v0.17.0 |
| [Full-span grid item](grid-span-full.md) | Withdrawn; grid and row supersedes |
| [Icon redesign](icon-redesign.md) | Implemented |
| [Localizable breadcrumbs](localizable-breadcrumbs.md) | Branch implementation `392b87aca` |
| [Material preset](material-preset.md) | Implemented; amended 2026-12-20 by application presets and 2026-12-24 by material fidelity |
| [Material preset fidelity](material-fidelity.md) | Implemented in the working tree, 2026-12-24, uncommitted; dedicated fidelity pass and general core tokens for `material` |
| [Metro preset](metro-preset.md) | Implemented; amended 2026-12-20 by application presets and 2026-12-24 by metro fidelity |
| [Metro preset fidelity](metro-fidelity.md) | Implemented in the working tree, 2026-12-24, uncommitted; dedicated fidelity pass and 2px control frames for `metro` |
| [Natural-width actions](natural-width-actions.md) | Branch implementation `392b87aca` |
| [Nav-link target size](nav-link-target-size.md) | Implemented |
| [Neutral card container](neutral-card-container.md) | Branch implementation `392b87aca` |
| [Page notices](page-notices.md) | Branch implementation `392b87aca` |
| [Passive badges](passive-badges.md) | Branch implementation `392b87aca` |
| [Print in main builds](print-in-main-build.md) | Released v0.17.0 |
| [Print visibility](print-visibility.md) | Released v0.17.0 |
| [Radius relations](radius-relations.md) | Implemented; dropdown list and concentric corners revised by nested radii |
| [Segmented radio](segmented-radio.md) | Present in v0.17.0 source; row/column revision below supersedes wrapping |
| [Segmented row or column](segmented-row-or-column.md) | Branch implementation `392b87aca` |
| [Shadow-host theme](shadow-host-theme.md) | Released v0.17.0 |
| [Stacked nav disclosure](stacked-nav-disclosure.md) | Implemented |
| [Surface and edge model](surface-and-edge-model.md) | Implemented grammar; tuning superseded |
| [Surface depth](surface-depth.md) | Implemented tuning |
| [Table code cells](table-code-cells.md) | Branch implementation `392b87aca` |
| [Table controls](table-controls.md) | Present in v0.17.0 source; opt-in removed 2026-11-14 for a native default (breaking) |
| [Token export](token-export.md) | Released v0.16.0 |
| [Typographic roles](typographic-roles.md) | Implemented base; later heading and table revisions apply |
| [Editorial tables and card composition](table-presentation.md) | Branch implementation `7dff80b0d`, unreleased; base redesign and shared matrix |
| [Native defaults and API reduction](native-defaults-and-api-reduction.md) | Branch implementation `7dff80b0d`, unreleased; five classes and one token removed, native control cells and command footers |
| [Action bar](action-bar.md) | Branch implementation `7dff80b0d`, unreleased; gh#146; reduced to layout only |
| [Sortable table headers](sortable-table-headers.md) | Branch implementation `7dff80b0d`, unreleased; gh#147; table gate removed |
| [Checkbox-selected rows](selected-table-rows.md) | Branch implementation `7dff80b0d`, unreleased; gh#148; table gate removed |
| [Sticky table headers](sticky-table-headers.md) | Withdrawn from the core 2026-11-14; application recipe instead; gh#149 |
| [Compact table density](compact-tables.md) | Withdrawn 2026-12-17, never released: the row height is a token ([density and metrics](density-and-metrics.md)); gh#150 |
| [Interactive card links](interactive-card-links.md) | Branch implementation `075b7f0dc`, unreleased; native link case of the existing card primitive |
| [Native links with button presentation](button-like-links.md) | Branch implementation `075b7f0dc`, unreleased; one presentation utility, native link semantics |
| [Choice presentation and interaction motion](choice-presentation-and-motion.md) | Branch implementation `075b7f0dc`, unreleased; segmented track, thresholds, switch state and reduced motion |
| [Native hidden state](native-hidden-state.md) | Branch implementation `075b7f0dc`, unreleased; internal cascade defects and legacy ARIA exception |
| [Non-modal dialogs, native backdrop and scrollable dialog bodies](dialog-non-modal-and-scroll.md) | Branch implementation `docs/recipes-page`, unreleased; non-modal `<dialog open>`, `dialog::backdrop`, scrollable body |
| [Text add-ons in `.group`](group-addons.md) | Branch implementation `docs/recipes-page`, unreleased; `span` and `output` prefix/suffix add-ons in `.group` |
| [Native HTML coverage for application screens](native-html-coverage-b2.md) | Branch implementation `docs/recipes-page`, unreleased; compact table cell actions, wrapped-label helpers, `dl > div`, toggle buttons, container-aware search, `tfoot` / multi-row `thead` |
| [Native command menus with `<menu>` in `[popover]`](popover-menu.md) | Branch implementation `docs/recipes-page`, unreleased; native `<menu>` command rows inside `[popover]` |
| [Remove `.outline` button variants](remove-outline-buttons.md) | Branch implementation `docs/recipes-page`, unreleased; breaking removal of `.outline` and `--cirth-button-outline-border-color` |
| [Semantic selector cleanup, editorial boundary and compact color input](semantic-and-editorial-cleanup.md) | Branch implementation `docs/recipes-page`, unreleased; breaking cleanup of `summary[role="button"]`, `[role="search"]`, `[aria-busy="true"]`, editorial boundary and color input |
| [Token namespace cleanup, preset hook promotion, motion unification and small font step](token-and-preset-cleanup.md) | Branch implementation `docs/recipes-page`, unreleased; breaking removal of 10 dead tokens and 6 unused motion primitives, promotion of 19 preset hooks |
| [Dialog header flex, form-wrapped bands, group refinements and form invalid/inert states](dialog-card-group-and-form-states.md) | Branch implementation (`docs/recipes-page`, unreleased); Round 2 B.1 flex dialog header, form-wrapped dialog/card bands, `.group` refinements, token-based `form:has(:user-invalid)` and `fieldset[inert]`/`form[inert]` |
| [Residual native HTML coverage, scroll focus insets, coarse touch targets and DTCG transition export](native-html-and-touch-coverage-b2.md) | Branch implementation (`docs/recipes-page`, unreleased); Round 2 B.2 inset scroll focus, 44px coarse targets, `input[type="image"|"file"|"submit"]`, `select[size]`, `popovertargetaction="hide"`, responsive media, `<data>`, `a.button` flex, `th.numeric > .sort` and DTCG `transition` |
| [Token surface cleanup, control shadow slot separation and legacy ARIA/HTML hook removal](token-surface-and-legacy-hooks-cleanup.md) | Branch implementation (`docs/recipes-page`, unreleased); 💥 breaking change; Round 2 C.2/C.3 dead token removal, `--cirth-control-box-shadow` slot separation, accordion/table token cleanup, `label[aria-disabled="true"]` and `button[rel="prev"]` removal |

## The evidence ledger

The part that earns the document. Every claim about behavior gets a row saying
what was observed, where, and what it licenses you to claim.

Three verdicts, and the distinction between them is the point:

- **Verified**: reproduced here, now, on a named browser, artifact, or
  command. Record the version; "latest Chrome" ages into a useless claim.
- **Reported**: believed, but inherited from an earlier run, an upstream
  issue, or another project. Not reproduced for this document.
- **Invalid**: evidence that turned out not to support its label. **Keep the
  row.** Deleting it means the next reader repeats the mistake, and the fact
  that a check failed to prove something is itself worth knowing.

A ledger with no `Reported` rows is usually a ledger that is not being honest
about the difference.

Two rules that sound pedantic and are not:

- Say which artifact was measured. `dist/cirth.min.css` at a named commit is
  evidence; "the build" is not.
- Never promote a row's verdict without re-running it. If a `Reported` row
  becomes `Verified`, the run that did it goes in the row.

### Evidence that no longer exists

The audit notes, task prompts and evidence folders of November 2026
(`docs/design-audit-*.md`, `docs/prompts/`, `docs/audits/<date>/`, the
work plans) were removed on 2026-11-13; the reviewer templates now live in
[`agents/`](../agents/README.md) at the repository root. Historical ledger rows
that cite them keep the verdict they recorded then; a path in code
formatting names where the evidence was, not where it is. Removed external
comparison rows are not replaced with new local verification.
Invalid attempts retain their verdict and failure reason even when the retired
comparison source is no longer named. Re-run any current-artifact claim
before promoting it, as for any `Reported` row.

## Writing one

Copy [`TEMPLATE.md`](TEMPLATE.md) to `specs/<short-slug>.md`. Name it after the
change, not the issue number, so it is still findable when the tracker is not
to hand: `accent-token-roles.md`, not `issue-96.md`. Link the issue from the
header instead.

[`accent-token-roles.md`](accent-token-roles.md) is a worked example.

Keep it short. A spec that nobody finishes reading protects nothing.
