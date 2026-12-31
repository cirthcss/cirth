# <Change name>

| | |
| --- | --- |
| Issue | gh#<n> |
| Status | Draft · Implementing · Branch implementation (commit, unreleased) · Released (version) · Withdrawn |
| Baseline | `<commit>` on `<branch>` |
| Breaking | Yes / No; name default/API changes and additive class collisions |
| Related / supersedes | Local specs and exact clauses; say whether supersession is proposed or implemented |

<One paragraph: what changes, and for whom. If a reader stops here, they should
still know whether this affects them.>

## Scope and API review

Outcome: Native default / Existing primitive / Recipe or application CSS /
Justified core extension / Out of scope.

Name the concrete use cases and evidence that the need is general. Identify
which claims are Verified or Reported; repeated viewports of one fixture do
not establish different use cases. A missing HTML element alone is not a
reason to add public API.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Native HTML and default styling | <reproduction> | <choose or explain gap> |
| Existing primitives | <reuse or overlap> | <choose or explain gap> |
| Application recipe | <complete HTML/CSS and app-owned behavior> | <choose or explain gap> |
| Core extension, only if needed | <smallest general contract> | <why the alternatives are insufficient> |

List added/removed classes, tokens and selector responsibilities, including
their composition, compatibility, test and documentation costs. Keep one
opt-in per responsibility. Do not introduce ARIA or inappropriate elements
to avoid a class. Preserve any published contract until migration is ready.

For utilities, weigh frequency, clarity and repeated author CSS avoided.
Record the cost to consumers of the recipe replacement as well as the cost
of core API. A few lines of equivalent CSS or a smaller class count alone
do not justify removal; retain useful HTML-only authoring for common needs.

## Contract

Define this in Cirth terms with native HTML, local tokens/classes and local
source paths. Examples must work with Cirth alone for the presentation they
claim; identify application-owned behavior explicitly. Do not require an
external design reference or component implementation.

What Cirth promises once this lands, stated so that it can be falsified.

Say what the change does **not** promise too. Most support questions come from
a reasonable reading of a contract that was never written down: name the
reading you are ruling out.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| <the behavioral claim> | <what was observed> | <browser + version, or command + artifact> | Verified |
| <an inherited claim> | <who reported it, when> | <not reproduced here> | Reported |
| <a claim that did not hold> | <what was actually observed> | <where> | Invalid |

Verdicts: **Verified** (reproduced here, now) · **Reported** (believed, not
reproduced) · **Invalid** (did not support its label; keep the row).

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| <what was chosen> | Design / Constraint / Existing contract | <why, in one line> |

Record the rejected options with them. A decision without its alternatives
reads as inevitable, and gets reopened by the next person who thinks of one.

## Acceptance

- [ ] The scope outcome follows good native defaults, few composition primitives and application recipes; any new core API has evidence of general need.
- [ ] Class-only tokens and print resets are guarded behind `@if $enable-classes` so they never leak into `dist/cirth.classless.css`.
- [ ] `@media print`, Shadow DOM `:host`, and scoped `[data-theme]` subtrees flatten and remain legible.
- [ ] `forced-colors: active` and `any-pointer: coarse` (44px target floor) are verified.
- [ ] This spec is indexed in `specs/README.md`.
- [ ] Every added or retained public `:root` token has a documented, concrete consumer customization use case.
- [ ] <Observable condition, checkable by someone who did not write the change.>
- [ ] <Verification command or fixture, named.>
- [ ] <Documentation or migration note, named by file.>

## Migration

Delete this section if the change is not breaking. Otherwise: what a consumer
must change, as a table they can work through, and what they can leave alone.

## Open questions

What is still unresolved, and what would settle it. Close each one in place
rather than deleting it, so the reasoning stays attached to the outcome.
