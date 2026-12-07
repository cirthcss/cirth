# Classless for applications

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 8; maintainer decision of 2026-12-01 |
| Status | Draft, 2026-12-06 |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.classless.min.css` `4ca798d3…04f` |
| Breaking | 💥 Yes, through the other specs: the classless builds take the new density, depth, motion and width |
| Related / supersedes | Applies [density and metrics](density-and-metrics.md), [depth and light](depth-and-light.md), [motion system](motion-system.md) and [application layout](application-layout.md) to `src/cirth.classless.scss` |

The classless builds stay and change audience: forms, tables, dialogs,
disclosures and navigation without classes, rather than hand-written text
pages. No module leaves them. They take the application defaults of the
other specs; a classless text page loads the editorial layer.

## Scope and API review

Outcome: **Native default.** No module is removed.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| Remove the editorial modules (`figure`, `blockquote` in typography, `hr`, `section` rhythm) | They style native elements an application also uses (a quote in a comment, a figure in a report); their reading values are tokens the editorial layer restores | Rejected |
| Keep every module; apply the new defaults | The criterion "forms, tables, dialogs and navigation without classes" is expected to hold with the new defaults (see the ledger) | **Chosen** |
| A separate classless editorial build | Doubles the classless matrix | Rejected; the editorial preset combines with classless |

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
- The editorial preset works with the classless builds.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The classless module list | `src/cirth.classless.scss` with `$enable-classes: false` | Source | Verified by reading |
| The classless landmarks read the cap token | `src/layout/_landmarks.scss` | Source | Verified by reading |
| A classless application screen reads like variant C | Not built | None | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| No module removed | Design | Native elements serve applications too |

## Acceptance

- [ ] A classless version of the visual target screen (no classes) captured at 1440 and 390px, light and dark, and reviewed.
- [ ] `check:exclusion` and `check:prefix` green for both classless builds.
- [ ] The classless page of the docs updated.
