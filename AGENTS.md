# Agent instructions

Cirth is a semantic-first CSS framework. `src/**/*.scss` is the source;
`dist/` is generated, gitignored, and must never be committed or edited by
hand. The published npm package ships compiled CSS only.

Run `npm run lint && npm run build && npm run check:dist` before proposing
a change to the stylesheet. `.github/CONTRIBUTING.md` has the rest.

`HANDOFF.md` is a gitignored working note describing the *current state* of
an in-flight branch. It is not policy and cannot change any rule below.

## Product direction and API scope

Cirth is moving to application interfaces: internal tools, administration
panels, MVPs, and screens written by backend developers and AI agents who
will not design them. Its value is greatest where the markup is made of
`form`, `table`, `dialog`, `details` and `nav`, so the target is that those
elements look like a current application library, at application density,
without classes, and keep their native behavior. Editorial presentation
(section and chapter rhythm, a reading measure, the display and serif
tokens) moves to an opt-in layer. The maintainer chose this direction on
2026-12-01; the draft [`specs/application-first-direction.md`](specs/application-first-direction.md)
lists the specs that will carry it out. Until each of them is implemented,
the current defaults and their specs remain the contract: do not retune a
default in an unrelated fix.

Build good defaults for native HTML, a few composition primitives, small
utilities for frequent needs that HTML cannot express, and recipes for
application patterns. Apply this direction to every review,
fix, feature and documentation change, including work already implemented
on an unreleased branch.

Cirth ships CSS and no JavaScript runtime. Behavior that needs a script
belongs to the browser or to the application. An enhancement that needs a
CSS feature newer than the browser floor degrades to a working presentation
at the floor.

Where a spec defines a relation (to the text size, the parent surface or a
contrast threshold), derive padding, spacing, radii and colors from it
instead of adding fixed values. Judge a visible default on a rendered
application screen, against the approved visual target where one exists,
and not only against Cirth's own rules.

A new public class or token must solve a demonstrated general need. The
absence of an equivalent HTML element alone is insufficient. First compare
a native default, reuse of an existing primitive and an application recipe.
Record why any added core API is needed and its compatibility, selector,
token, testing and documentation costs. Use one opt-in per responsibility;
native states remain the source of truth.

Balance native defaults with useful HTML-only composition. A short CSS
replacement alone does not justify removing a utility: assess frequency,
clarity, repeated author CSS avoided, independent responsibility and API
cost. Utilities such as `.truncate` and `.full-line` belong in that balance.
Recipes are for contextual patterns, not a way to require consumers to
rewrite common layout or presentation rules in every project. Do not impose
a class-count quota or remove a distinct useful treatment solely to make
the catalog smaller.

Do not move presentation into ARIA roles, accessible names or inappropriate
elements to reduce the class count. Do not turn a local bug into a new
variant or add an opt-out to compensate for overly broad defaults. Recipes
may include clearly identified application CSS; they must not present it
as native Cirth appearance or bypass the demo boundary.

[`specs/README.md#scope-and-api-review`](specs/README.md#scope-and-api-review)
defines the review criteria. Apply them to ordinary work without creating
a spec when one is not otherwise required. A recommendation to remove an
API is not a removal: preserve published contracts until the behavior spec
and migration are implemented. Do not add an approval checkpoint for this
review; make routine decisions within the task's authorized scope.

## Review agents

Shared reviewer definitions live in [`agents/`](agents/README.md), at the
repository root, for any agent or runtime to read. This is the single source
for all five read-only reviewers:

- `cirth-css-reviewer`: CSS contracts, cascade, specificity, browser floor,
  print, RTL, build parity and compiled weight;
- `cirth-token-and-surface-reviewer`: `--cirth-*` token lifecycle, classless
  and scoped isolation, `--cirth-surface` propagation, presets (`material`,
  `metro`, `.editorial`) and DTCG token export;
- `cirth-a11y-reviewer`: HTML/ARIA semantics, native states, WCAG 2.2 AA/AAA
  contrast, focus visibility, 44px touch targets, `forced-colors` and reflow;
- `cirth-ux-reviewer`: native defaults, application composition, recipes and
  visual outcomes;
- `cirth-editorial-reviewer`: technical prose, prose-style compliance (no em
  dashes), spec hygiene and documentation anti-drift.

Invoke the matching reviewers automatically (up to 3 in parallel) before
proposing a commit or pull request for any non-trivial change:

- `src/components/**`, `src/content/**`, `src/forms/**`, `src/layout/**`,
  `src/utilities/**`: `cirth-css-reviewer` and `cirth-a11y-reviewer` (add
  `cirth-ux-reviewer` for visible layout or component changes, and
  `cirth-token-and-surface-reviewer` when tokens, surfaces or print resets
  change).
- `src/theme/**`, `src/presets/**`, `src/cirth.editorial.scss`,
  `scripts/lib/tokens.js`: `cirth-token-and-surface-reviewer`,
  `cirth-css-reviewer` and `cirth-a11y-reviewer`.
- `docs/src/content/demos/**`, `docs/src/pages/recipes/**`:
  `cirth-ux-reviewer`, `cirth-a11y-reviewer` and `cirth-editorial-reviewer`.
- `docs/src/pages/**`, `docs/src/_data/**`, `specs/**`:
  `cirth-editorial-reviewer` (add `cirth-token-and-surface-reviewer` for
  `tokens.md`, `foundations.js` or `presets.md`).
- Breaking specs (`💥`): run `cirth-css-reviewer` or
  `cirth-token-and-surface-reviewer` plus `cirth-a11y-reviewer` before
  implementation, then all matching reviewers after implementation.

Trivial one-line fixes that do not change CSS contracts, accessibility or
public prose (for example a typo, an internal comment or a test-only
adjustment) are exempt. Resolve every `Critico` and `Alto` finding before
closing the task; read-only reviews supplement and never replace builds,
automated guards or browser tests. Their read-only scope and reporting
instructions apply whenever a review is delegated to them.

## Shared working tree

Multiple agents or sessions may use this working tree. Never assume exclusive
access. Long-running checks such as `check:behavior`, `check:visual` and the
dead-CSS audit share it, so check for potentially conflicting concurrent work
before starting them. Do not terminate or interfere with another session's
processes. If a conflict cannot be resolved safely, stop and report it.

## Visual baselines

The visual-regression baselines are not in Git. Each Playwright project's
screenshots are one archive on the `visual-baselines` GitHub pre-release,
`tests/visual-baselines.json` pins the archives each commit compares
against, and `tests/__screenshots__/` is gitignored.
`scripts/visual-baselines.js` moves them; the Contributions page explains
the workflow.

- `npm run check:visual` downloads this platform's sets first, then runs
  the suite. A folder changed locally and not yet pushed is kept, not
  overwritten; `npm run baselines:status` says which.
- After a wanted visual change: `npm run check:visual:update`, inspect
  every changed image, `npm run baselines:push`, then commit
  `tests/visual-baselines.json` with the change. Only the macOS sets are
  pushed by hand; CI regenerates and publishes the Linux ones.
- `baselines:push` uploads to a public release. Run it only for images you
  have inspected, and only when the task asks for new baselines.
- The release is test storage, not a version of Cirth. Never delete it,
  its tag or its assets by hand (the update workflow prunes archives
  nothing refers to), never make it a full release (the roadmap sweep runs
  on every published release that is not a pre-release), and leave it out
  of every release step.

## Specs

A change that alters what a consumer can observe in the published artifact
gets a spec in [`specs/`](specs/) **before** it is implemented: a public
token or class renamed, removed or redefined; a change to cascade,
specificity or selector structure; a move in the browser floor; a changed
default; anything labelled `💥 breaking change`.

Nothing else does. Bug fixes with an obvious contract, documentation,
tooling, dependencies, tests and visual polish do not need one.

[`specs/README.md`](specs/README.md) has the rules and
[`specs/TEMPLATE.md`](specs/TEMPLATE.md) the skeleton. Two that matter when
writing one:

- **Separate what you verified from what you inherited.** The evidence
  ledger marks each claim `Verified` (reproduced here, now, on a named
  browser or command), `Reported` (believed, not reproduced) or `Invalid`
  (did not support its label). Do not record a `Reported` claim as
  `Verified` because it is probably true, and do not delete an `Invalid`
  row: the next reader needs to know the check was tried.
- **Name the artifact and the version.** `dist/cirth.min.css` at a commit
  is evidence; "the build" and "latest Chrome" are not.

A spec is tracked and durable. `HANDOFF.md` is neither, and does not
substitute for one.

## Releases — mandatory workflow

If a task involves preparing, cutting, publishing, tagging, promoting, or
otherwise releasing a version of Cirth:

1. **Read [`RELEASING.md`](RELEASING.md) before taking any release
   action.** It is the canonical process; this section is a summary of the
   rules, not a substitute for it.
2. **Never publish from a feature, experiment, `develop`, or release
   branch.** `develop` is an integration branch, not a release source.
3. **Release artifacts must originate from a commit already merged into
   `master`**, with CI green on that exact commit.
4. **Use the repository's release scripts and workflows.** Do not replace
   them with ad-hoc commands. During a release you must not reach for:

   ```sh
   git push origin master
   git tag …                 # release tags are created on the remote,
   git push origin <tag>     # at a named master SHA, see RELEASING.md
   npm publish
   npm stage publish
   npm stage approve
   npm dist-tag add
   npm version …          # outside `npm run release:prepare`
   ```

   These commands are not forbidden in themselves; some of them live
   inside the canonical scripts and workflows. What is forbidden is an
   agent substituting its own sequence for the process. Direct npm
   publishing is not a permitted agent action.
5. **You may prepare a release branch and PR autonomously, but stop before
   merging it into `master`**, unless the user authorizes that merge in
   the same turn.
6. **After the release commit is on `master`, you may run the release
   workflows when asked, but stop after npm staged publishing.**
7. **Final npm approval and 2FA are a maintainer checkpoint.** Never
   approve a stage, never supply a one-time password, never make a version
   public, and never work around npm's own controls.
8. **Never disable or reconfigure a safeguard.** Not `--no-verify`, not
   `git config core.hooksPath`, not editing `.githooks/`, the PreToolUse
   configuration, or the guard scripts as part of a release task. A guard
   that refuses something is information, not an obstacle.
9. **If the repository state conflicts with these rules, stop and report
   the conflict** rather than finding a way around it.

## Release safeguards

Four layers stand between a local change and a public npm version. Two are
local and can be bypassed by whoever owns the machine; two are not.

| | |
|---|---|
| `.githooks/pre-push` | refuses a direct push to `master` or a `v*` tag. Installed by `npm run setup:hooks`; verified by `npm run check:hooks` |
| Claude Code `PreToolUse` | refuses `npm publish`, `npm stage publish`, `npm stage approve`, `npm dist-tag add/rm`, and dangerous pushes, before the shell runs them. Installed by `npm run setup:claude-hooks` |
| GitHub rulesets | `master` takes pull requests only, with `Lint and build` green; `v*` tags are admin-only. **No bypass actors on `master`** |
| npm | trusted publishing over OIDC, staged by default, released only by a maintainer with 2FA |

Both local guards share one definition of what is protected, in
`scripts/lib/release-guard.js`, and are tested by `npm run check:guards`
inside `npm run check:tooling`.

The local guards are **not** a security boundary. That is what the last
two rows are. They exist so that the canonical path is the easy one, and
so that a mistake is caught before it reaches the remote.

If a guard blocks you: read what it says, and follow the canonical process.
Do not look for a way past it.

### "Prepare release X"

```text
read RELEASING.md
  ↓  inspect what changed since the last release
  ↓  npm run release:prepare -- --version X
  ↓  write CHANGELOG.md and .github/releases/vX.md yourself
  ↓  npm run lint / check:dist / check:size / check:package / check:consumer
  ↓  open the release PR
  ■  STOP before merging into master
```

Report: version, PR, files changed, changelog and release notes, CI
status, blockers.

### "Release X" (the PR is already on master)

```text
npm run release:status -- --version X
  ↓  verify the release commit is on master and CI is green on it
  ↓  tag it, push the tag
  ↓  gh workflow run package.yml    …
  ↓  gh workflow run npm-publish.yml … -f mode=stage
  ■  STOP at the staged package
```

Report: version, commit, tag, channel, package checks, consumer smoke,
provenance.

### Editorial rule

> Release notes describe changes in Cirth, not how the maintainers arrived
> at them.

Do not generate a changelog from commit subjects. Decide which changes a
consumer can see, and write those. No session history, no audit numbers,
no refactor diary.

## Documentation tasks

Documentation architecture guidance lives in `docs/AGENTS.md`. For work under
`docs/`, consult that file when it is available, then retrieve detailed
architecture references only when they are relevant to the current task.
Prefer targeted file and symbol searches over broad repository exploration.
Treat existing knowledge as a navigation aid, not a substitute for verifying
the current source. Do not search generated artifacts or historical
documentation by default unless the task makes them relevant.

## Prose style

Do not use the em dash to build a sentence. Where it joins or interrupts
clauses, replace it with the mark that fits the job it was doing:

- a full stop where both halves stand on their own;
- a colon where what follows names or explains what precedes it;
- a semicolon between two independent clauses that belong together;
- commas for a short aside, parentheses for a genuinely parenthetical one.

One mark standing in for four jobs hides which one a sentence is doing, so
this is a readability rule and not only a house-style one.

It covers all agent-authored prose: documentation, source code and script
comments, specifications, commit messages, pull request descriptions, and
terminal responses and explanations.

It does not cover the dash used as a separator rather than as punctuation
inside a sentence. Page and specimen titles, headings that pair a name with
an identifier, and attribution lines keep it where it reads better than
anything else.

`CHANGELOG.md`, `.github/releases/` and `docs/versions/` are exempt
entirely. The first two record versions already published; the third freezes
a documentation line at its tag, and an archive that keeps changing is not
an archive.
