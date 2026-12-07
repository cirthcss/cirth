# Editorial layer

| | |
| --- | --- |
| Issue | [Application-first direction](application-first-direction.md), spec 6; maintainer decision of 2026-12-06 to decide it last |
| Status | Draft, 2026-12-06; the mechanism is decided after the other specs |
| Baseline | `dd2799b1f` on `docs/recipes-page`, package 0.17.0; `dist/cirth.min.css` `f32d8009…4b1c38` |
| Breaking | No by itself: it restores, for text pages, what the other specs change. Material and Metro editorial versions, if any, are decided here |
| Related / supersedes | Restores what [density and metrics](density-and-metrics.md) and [application layout](application-layout.md) change for reading; revises the reading presentation of [typographic roles](typographic-roles.md) |

Text pages need a reading presentation that the core no longer gives:
16px running text on a 24px line, the section and chapter rhythm, a 60rem
measure, the reading heading ladder. This spec defines that presentation
as an opt-in preset. If you publish text pages, you will load it. Following
the maintainer, it comes last: first one editorial preset for the default
theme, then a decision on whether Material and Metro get editorial
versions, stay specific to applications, or change role.

## Scope and API review

Outcome: **Justified core extension**: one stylesheet, `presets/editorial`,
token-only if the other specs keep their rules token-driven.

| Alternative | Evidence / limitation | Decision |
| --- | --- | --- |
| One token-only editorial preset | Spec 5 keeps the rhythm and the cap as tokens; spec 1 keeps the text sizes and the two heading sizes as tokens: the preset restores them without rules, and `check:dist`'s preset invariant (custom properties on theme roots only) holds | **Proposed** |
| A layer of rules, as an exception to the preset invariant | Needs a new artifact category (dist manifest, `check:dist` invariants, scoped and classless variants, exports) | Only if a reading rule cannot be a token |
| Editorial versions of Material and Metro now | The maintainer deferred them | Deferred |
| No editorial path | Text sites lose their presentation on upgrade | Rejected |

API cost: one export (`./presets/editorial`), one dist file per minified
and expanded form; `check:package`, `check:consumer` and the docs preset
picker list it.

## Contract (proposed)

The preset sets, on the theme roots:

| Token | Core (applications) | Editorial |
| --- | --- | --- |
| `--cirth-font-size-md` | 0.875rem | 1rem |
| `--cirth-line-height` | `calc(20 / 14)` | 1.5 |
| `--cirth-h1-font-size` | 1.375rem | `var(--cirth-font-size-3xl)`, today's `h1` |
| `--cirth-h2-font-size` | 0.9375rem | `var(--cirth-font-size-2xl)`, today's `h2` |
| `--cirth-meta-font-size` / `--cirth-label-font-size` | 0.75rem / 0.8125rem | 0.8125rem / 0.875rem |
| `--cirth-flow-group` / `-section` / `-chapter` | 1.5 / 1.5 / 2 × spacing | 2 / 3 / 5 × spacing (32 / 48 / 80px) |
| `--cirth-container-max-width` | `100%` | 60rem |

Interface and running text share `--cirth-font-size-md` (spec 1, answer
to Q3), so controls grow with the text: 24 + 2 × 8 + 2 = **42px** (0.17.0:
44px); the 44px floor under a coarse pointer stays. Card and dialog insets
stay 16px: spec 1 sets them on the card rule, out of a preset's reach.
Depth and motion stay those of the core. It combines with the default
theme today; with Material and Metro after the deferred decision.

Not promised yet: the display font size (`--cirth-display-font-size`) and
the serif role (`--cirth-font-family-serif`), which no element reads by
default, keep their values; the preset may use them.

## Evidence ledger

| Claim | Evidence | Where | Verdict |
| --- | --- | --- | --- |
| The rhythm and the cap are tokens read by the rules | `src/content/_flow.scss` reads `--cirth-flow-*`; `.container` and the classless landmarks read `--cirth-container-max-width` | Source | Verified by reading |
| A preset may only override custom properties | `scripts/check-dist.js` preset invariant | Source | Verified by reading |
| Display and serif tokens are read by no element by default | `docs/src/pages/content/typography.md` ("which no element takes by default"); no rule in `src/` reads them | Source | Verified by reading |
| Controls read `--cirth-font-size-md` and `--cirth-line-height` | `src/helpers/_metrics.scss`, `src/content/_button.scss`, `src/forms/_basics.scss` | Source | Verified by reading |
| Controls at 44px and text at 16px on a 24px line in 0.17.0 | `docs/audits/2026-12-04-visual-target/captures/measure-v0.17.0.json`, 2026-12-04 | Chromium 149, Firefox 151, WebKit 26.5 | Verified |
| A 0.17 text page with the editorial preset renders like 0.17 in text, rhythm and measure | Not built | None | Reported |

## Decisions

| Decision | Basis | Rationale |
| --- | --- | --- |
| Decided last; one editorial preset first | Maintainer, 2026-12-06 | The application direction first |
| Token-only as the proposal | Design | Keeps the preset invariant |
| Controls follow the text under the preset. Rejected: a separate interface text token | Q3 of the framework (one text size) | One token for text; an editorial page has few controls |

## Acceptance

- [ ] The mechanism and the fate of Material and Metro decided by the maintainer.
- [ ] A 0.17 text fixture with the preset matches 0.17 in text size, line height, heading sizes, rhythm and measure within a stated tolerance, in three engines. Everything else is expected to differ and is listed from the measurement: control heights (42px against 44px), card insets (16px against 24px), the metrics and weights of spec 1, the materials of spec 3, the motion of spec 4 and the relations and filter form of spec 5.
- [ ] Exports, manifest, checks and docs preset picker list the preset.

## Open questions

1. **Material and Metro.** Editorial versions, specific roles, or neither.
2. **Mixed pages.** A preset sets tokens on the theme roots only, so it
   restores 16px for the whole page. A page that mixes an application
   screen and long text would need a rule that scopes the reading tokens
   to `article`, which is the layer of rules the scope review keeps as
   the fallback.
