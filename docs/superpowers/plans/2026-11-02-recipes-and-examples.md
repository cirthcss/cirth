# Recipes and Examples Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `/examples/` showcase with a `/recipes/` index and one page per recipe, add standalone recipe renders for every build and theme, and rebuild `/examples/` as the home of complete applications.

**Architecture:** One data module (`docs/src/_data/recipes.js`) drives the index, the recipe pages (Eleventy pagination) and the standalone renders under `/lab/recipes/`. Recipe pages render inline in the docs' own default build and follow the header's preset switcher; the `/lab/recipes/` renders load the authentic default or scoped lab stylesheet plus a preset, so tests can walk the build × theme × mode matrix without docs JavaScript. Filter and width control are CSS-only (radio groups and `:has()`), in the site's existing "works in CSS alone" pattern.

**Tech Stack:** Eleventy (Nunjucks), Cirth's own stylesheet, Playwright (behaviour, visual), axe via `scripts/check-a11y.js`.

**Spec:** `docs/superpowers/specs/2026-11-02-recipes-and-examples-design.md`

## Global Constraints

- Branch `docs/recipes-page`. Never edit or commit `dist/` or `docs/dist/`.
- Recipe snippets live in `docs/src/content/demos/recipe-<slug>.html` and contain no `style=""`, no `<style>`, no `<script>` and no class that `cirth.min.css` does not ship.
- A recipe is a piece of a page, never a page. One parent component decides its section.
- Contexts, exactly, in this order: `marketing` "Marketing", `application` "Application UI", `ecommerce` "E-commerce", `blog` "Blog & articles".
- Builds in scope: `default` (`cirth-lab-default.css`) and `scoped` (`cirth-lab-scoped.css`, wrapper `.cirth`). Classless builds are out of scope and the Recipes intro says so once.
- Themes in scope: `themeVariants` from `scripts/lib/docs-site.js` (default plus every preset in `src/presets/`), light and dark.
- Width control values: Narrow `360px`, Medium `768px`, Wide `100%` (Claude's call; the spec fixes only the three names).
- URLs: `/recipes/`, `/recipes/<slug>/`, `/lab/recipes/<slug>/<build>/<theme>/`.
- A recipe that cannot be built cleanly from shipped classes is `status: "coming-soon"` with an `issue` number; no workaround ships.
- `npm run baselines:push` and filing GitHub issues happen only after the maintainer confirms, in the moment.
- Prose: no em dash to build a sentence (root `AGENTS.md`), in copy, comments and commit messages.

## Review Focus

1. **Two recipes sharing an `id`** (a label `for`, a popover target) put duplicate ids on the index, where every thumbnail renders. Expected: unique ids. Test in Task 4.
2. **A wide recipe at Narrow width** (the data table) must scroll inside its own `overflow-auto`, never widen the preview. Expected: the preview has no horizontal overflow at any width for any ready recipe. Test in Task 3.
3. **Scoped render in dark mode with no `data-theme`** must follow `prefers-color-scheme`. Expected: a dark canvas inside `.cirth`. Test in Task 2.
4. **A context chip with nothing behind it** would leave an empty page. Expected: every context has at least one recipe (ready or coming soon), enforced by the data module at build time. Task 1.
5. **Scripting disabled.** Expected: the filter and width control still work, since both are CSS-only. Test in Task 4 and Task 3.

---

### Task 1: Recipe data, snippet shortcode, migrated snippets

**Files:**
- Create: `docs/src/_data/recipes.js`
- Modify: `docs/eleventy.config.js:349-385` (extract `readSnippet`, add `snippet` shortcode)
- Rename (`git mv`): `example-sign-in.html` → `recipe-sign-in.html`, `example-data-table.html` → `recipe-data-table.html`, `example-pricing.html` → `recipe-pricing.html`, `example-profile.html` → `recipe-profile.html`, `example-faq.html` → `recipe-faq.html` (all in `docs/src/content/demos/`)
- Create: `docs/src/content/demos/recipe-navbar.html` (the navigation bar out of `example-app-navigation.html`, without breadcrumb or shell)
- Create: `tests/docs-recipes.spec.js`; Modify: `playwright.behavior.config.js` testMatch (add it)

**Interfaces:**
- Produces: `recipes.js` exports
  `{ contexts: {id,label}[], sections: Section[], all: Recipe[], ready: Recipe[], frames: Frame[] }` where
  `Section = { id, title, doc, recipes: Recipe[] }`,
  `Recipe = { slug, title, summary, demo, section, contexts: string[], uses: {text,link}[], status: "ready"|"coming-soon", issue?: number }`,
  `Frame = { recipe: Recipe, build: "default"|"scoped", theme: string, stylesheet: string, preset: string|null }`.
  `section` on each recipe is its section id; `demo` is `recipe-<slug>`.
- Produces: shortcode `{% snippet "recipe-<slug>" %}` returning the raw trimmed snippet HTML; `readSnippet(src)` shared with `buildDemo`.

- [ ] **Step 1: Write failing tests** in `tests/docs-recipes.spec.js` (`test.describe("recipe data")`, pure Node, no page):
  - `every context has at least one recipe`: for each `contexts[].id`, `all.some(r => r.contexts.includes(id))`.
  - `every ready recipe has its snippet`: `fs.existsSync(docs/src/content/demos/${r.demo}.html)`.
  - `every coming-soon recipe names an issue`: `Number.isInteger(r.issue)`.
  - `snippets add no CSS or script`: each ready snippet does not match `/style=|<style|<script/i`.
  - `frames cover ready × builds × themes`: `frames.length === ready.length * 2 * themeVariants.length`.
- [ ] **Step 2: Run, expect FAIL** (module missing): `npx playwright test --config=playwright.behavior.config.js --project=behavior-chromium --no-deps tests/docs-recipes.spec.js -g "recipe data"`
- [ ] **Step 3: Implement.** `recipes.js` declares sections Card, Form, Table, Navigation, Accordion with the five migrated recipes plus `navbar`; the data module itself throws at load on the rule in Review Focus 4, an unknown context id, or a duplicate slug, so `docs:build` fails loudly (same pattern as `[demo] missing snippet`). Which section Pricing and Profile belong to is decided from their markup (the parent component they lead with). Contexts per recipe are the builder's call. `frames` is built from `ready`, `["default","scoped"]` and `themeVariants` (require `scripts/lib/docs-site.js`); `preset` is `null` for the default theme, otherwise the theme name. Keep `_data/examples.js` for now (Task 6 removes it).
- [ ] **Step 4: Run, expect PASS**, then `npm run docs:build` succeeds.
- [ ] **Step 5: Commit** `docs(recipes): recipe data and the first migrated snippets`.

### Task 2: Standalone renders under `/lab/recipes/`

**Files:**
- Create: `docs/src/pages/lab/recipe-frame.njk` (layout false, pagination over `recipes.frames`, permalink `/lab/recipes/{{ frame.recipe.slug }}/{{ frame.build }}/{{ frame.theme }}/index.html`, `eleventyExcludeFromCollections: true`)
- Test: `tests/docs-recipes.spec.js` (`test.describe("recipe frames")`)

**Interfaces:**
- Consumes: `recipes.frames`, `{% snippet %}` (Task 1).
- Produces: the frame URLs above, used by Tasks 3 and 7.

`/lab/` is already in `excludedTopLevel` (`scripts/lib/docs-site.js:172`), so these pages stay out of `listPages()`, the docs a11y loop and search. Follow `docs/src/_includes/lab-ui.njk` for structure, minus `inert` and minus the `?theme=` script: a frame sets no `data-theme`, so the mode comes from `prefers-color-scheme`. The preset `<link>` comes after the build. Scoped wraps everything in `<div class="cirth">` with `.cirth { min-block-size: 100vh }`. Content: `<main class="container">{% snippet frame.recipe.demo %}</main>`. Title: `<recipe title> · <Build> build · <Theme>`.

- [ ] **Step 1: Write failing tests** (behaviour, against the built site with `createServer`/`startServer` from `scripts/lib/docs-site.js`):
  - `scoped frame loads the scoped build inside .cirth`: on `/lab/recipes/<first ready>/scoped/default/`, the first stylesheet href ends `cirth-lab-scoped.css` and `main` is inside `.cirth`.
  - `preset frame loads the preset after the build`: on `/…/default/<first preset>/`, the stylesheet hrefs in order end with `cirth-lab-default.css` then `presets/<preset>.css`.
  - `frames follow the colour scheme` (Review Focus 3): with `page.emulateMedia({ colorScheme: "dark" })`, for both builds, the computed background of `body` (default) or `.cirth` (scoped) has relative luminance below 0.2; with `light`, above 0.8.
- [ ] **Step 2: Run, expect FAIL** (404).
- [ ] **Step 3: Implement** the template.
- [ ] **Step 4: `npm run docs:build`, run, expect PASS.**
- [ ] **Step 5: Commit** `docs(recipes): standalone renders per build and theme`.

### Task 3: Recipe page with width control

**Files:**
- Create: `docs/src/pages/recipes/recipe.njk` (layout `base.njk`, pagination over `recipes.ready`, alias `recipe`, permalink `/recipes/{{ recipe.slug }}/index.html`, `bodyClass: docs-recipe-page`)
- Modify: `docs/src/styles/style.css` (new `.docs-recipe-*` rules next to `.docs-showcase-*` at ~2425)
- Test: `tests/docs-recipes.spec.js` (`test.describe("recipe page")`)

**Interfaces:**
- Consumes: `recipes.ready`, `recipes.sections`, frame URLs (Task 2).
- Produces: `.docs-recipe-stage` (the resizable container around the demo) and radio inputs `name="recipe-width"` with values `narrow|medium|wide`, used by Task 7's tests.

Page order: breadcrumb (Cirth `nav[aria-label="Breadcrumb"]`: Recipes › Section title linking `/recipes/#<section id>`), `<h1>`, summary, the width radio group (Cirth segmented choice, legend "Preview width", Wide checked), `.docs-recipe-stage` containing `{% demo recipe.demo %}`, "Open standalone" links to `/lab/recipes/<slug>/default/default/` and `/lab/recipes/<slug>/scoped/default/`, "Uses" list from `recipe.uses`, "Related recipes" (others in the same section, ready ones linked, coming-soon ones labelled). Width is CSS-only: `.docs-recipe-page:has(input[value="narrow"]:checked) .docs-recipe-stage { max-inline-size: 360px }`, medium 768px; the stage never exceeds the page. Docs CSS here sizes the stage only; it must pass `npm run check:demo-boundary`.

- [ ] **Step 1: Write failing tests:**
  - `preview and source are the same markup`: for each ready recipe, `.docs-demo-source code` text equals the snippet file (trimmed), and `.docs-demo-preview` is not empty.
  - `width control resizes the stage`: selecting each radio gives `.docs-recipe-stage` a `getBoundingClientRect().width` of 360, 768, and the full content width.
  - `no recipe overflows its stage` (Review Focus 2): for each ready recipe and each width, `stage.scrollWidth <= stage.clientWidth`.
  - `width control works without scripting` (Review Focus 5): new context with `javaScriptEnabled: false`, select Narrow, stage width is 360.
  - `standalone links resolve`: both hrefs return 200.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement** template and styles. If a ready recipe fails the overflow test at Narrow, that is a gap: report it, do not patch the snippet with extra CSS.
- [ ] **Step 4: Build, run, expect PASS;** `npm run check:demo-boundary` passes.
- [ ] **Step 5: Commit** `docs(recipes): recipe page with preview width control`.

### Task 4: Recipes index with filter, thumbnails and coming soon

**Files:**
- Create: `docs/src/pages/recipes/index.njk` (layout `base.njk`, `bodyClass: docs-recipes-page`, `<main … data-pagefind-body>` like `examples.njk`)
- Modify: `docs/eleventy.config.js` (demo `frame` value `"thumb"`: emits `<div class="docs-recipe-thumb" inert aria-hidden="true">…</div>` with no source band), `docs/src/styles/style.css`, `scripts/check-demo-boundary.js` (add `docs-recipe-thumb` to `containers`)
- Test: `tests/docs-recipes.spec.js` (`test.describe("recipes index")`)

**Interfaces:**
- Consumes: `recipes.contexts`, `recipes.sections`.
- Produces: `.docs-recipe-card[data-contexts="<space separated ids>"]`, sections `section.docs-recipe-section#<section id>`, radios `name="recipe-context"` with values `all` and each context id.

Intro copy says recipes use only `cirth.min.css` and the scoped build, not the classless builds. Filter: a Cirth segmented radio group, legend "Show recipes for", "All" checked. CSS-only: for each context `c`, `:has(input[value="c"]:checked) .docs-recipe-card:not([data-contexts~="c"]) { display: none }` and `:has(input[value="c"]:checked) .docs-recipe-section:not(:has([data-contexts~="c"])) { display: none }` (four explicit pairs; the data module's context list is the source of truth, and Task 1's tests guard it). Section header: title, recipe count, link to `section.doc`. Card: thumbnail via `{% demo recipe.demo, "thumb" %}`, scaled down and clipped (method is the builder's call), title as the link to `/recipes/<slug>/`, context labels. Coming-soon card: no thumbnail, no recipe link, a "Coming soon" label and a link to `https://github.com/cirthcss/cirth/issues/<issue>`.

- [ ] **Step 1: Write failing tests:**
  - `every ready recipe is linked`: one `a[href="/recipes/<slug>/"]` per ready recipe (respecting the site path prefix the way `doc-links.spec.js` does).
  - `filter hides other contexts and empty sections`: check `ecommerce`; every visible card's `data-contexts` includes it; every visible section has a visible card; check `all`; every card visible.
  - `filter works without scripting` (Review Focus 5): same, `javaScriptEnabled: false`.
  - `index has unique ids` (Review Focus 1): `[...document.querySelectorAll("[id]")].map(e => e.id)` has no duplicates.
  - `thumbnails are pictures`: every `.docs-recipe-thumb` has `inert` and `aria-hidden="true"`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Build, run, expect PASS;** `npm run check:demo-boundary` passes.
- [ ] **Step 5: Commit** `docs(recipes): index with context filter and thumbnails`.

### Task 5: New recipes and the gaps they find

**Files:**
- Create: `docs/src/content/demos/recipe-card-vertical.html`, `recipe-card-horizontal.html`, `recipe-card-article.html`, `recipe-sidebar.html`
- Modify: `docs/src/_data/recipes.js`
- Create (scratch, not committed): issue drafts in the session scratchpad

Card recipes compose `<article>` with its `header`/`footer` bands and shipped layout classes (the horizontal card is expected to use `.row`). The sidebar starts from the `nav-vertical.html` pattern. Two entries are `coming-soon` from the start: **Product card** (image reaching the card's edges; `src/components/_card.scss` has only header and footer bands) and **Clickable card** (no interactive state for a whole card). Any new recipe that fails Task 3's overflow test, needs a workaround or turns complex also becomes `coming-soon`.

- [ ] **Step 1: Write the four snippets and register them** as `ready`.
- [ ] **Step 2: Build and run the whole `tests/docs-recipes.spec.js`.** Expected: PASS. Any recipe that fails or needed a workaround moves to the gap list.
- [ ] **Step 3: Draft one issue per gap** (title, the recipe that found it, what was missing, what a fix would change for consumers and that it needs a spec in `specs/`), plus one follow-up issue listing the pieces to extract from the dropped dashboard, checkout, settings and article screens (with the commit that still has them).
- [ ] **Step 4: STOP. Show the drafts to the maintainer** and file only what they approve. Put the issue numbers in the coming-soon entries.
- [ ] **Step 5: Build, run tests, commit** `docs(recipes): card and sidebar recipes, coming-soon gaps`.

### Task 6: Examples page, builds comparison, links and navigation

**Files:**
- Rewrite: `docs/src/pages/examples.njk` (announcement only); Delete: `docs/src/_data/examples.js`, `docs/src/content/demos/example-{app-navigation,dashboard,checkout,settings,article}.html`
- Modify: `docs/src/pages/package.md` (add the "One interface, four builds" comparison after the "Screen builds" table), `docs/src/styles/style.css` (`.docs-showcase-page .docs-build-comparison` at ~2536 re-scoped for the package page; remove dead `.docs-example-*` rules)
- Modify: `docs/src/_data/nav.js:12` (topNav: `{ text: "Recipes", link: "/recipes" }` before Examples), `nav.js:245` (footer Start: Recipes before Examples), `docs/src/pages/index.md:15-17` (hero alt action `Recipes` → `/recipes`), `docs/src/_includes/home.njk:414` ("Browse recipes" → `/recipes`), `docs/src/pages/why-cirth.md:215`, `docs/src/pages/404.njk:17` (Recipes, "Pieces of interfaces built from plain elements.")
- Modify: `tests/docs-stack.spec.js:128-129` (hero button `Recipes` → `/recipes`), `tests/docs-stack.spec.js:1983` (`/examples/` → `/recipes/`)

Examples copy: complete applications live here; the first, a server-rendered CRUD application with htmx (link #153), is in progress; until then, Recipes has the pieces (link). No fragment forwarding for old `/examples/#…` anchors.

- [ ] **Step 1: Update the two `docs-stack.spec.js` assertions** and add to `tests/docs-recipes.spec.js`: `examples page announces the CRUD example and links to recipes` (contains a link to `/recipes/` and to `issues/153`; no `.docs-demo` on it), `package page shows the four builds` (four `iframe[src^="/lab/"]` inside `.docs-build-comparison` on `/package/`).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: `npm run docs:build`** (includes `check-doc-links`), run `tests/docs-recipes.spec.js` and `tests/docs-stack.spec.js`, expect PASS. `npm run check:demo-boundary` passes.
- [ ] **Step 5: Commit** `docs: Examples announces the CRUD example, builds move to Package`.

### Task 7: Visual and accessibility matrix

**Files:**
- Modify: `tests/visual.spec.js` (add `"recipes/index.html"` and one recipe page, `"recipes/card-vertical/index.html"`, to `visualPages`; add the frame loop)
- Modify: `scripts/check-a11y.js` (scoped frame pass after the specimen pass, ~line 230)

**Interfaces:**
- Consumes: `recipes.frames` (Task 1), frame URLs (Task 2).

Visual frame loop: one test per frame, named `recipe-<slug>-<build>-<theme>`, captured full page with a `captureFrame(page, url)` that skips `installTheme`/`waitForTheme` (frames have no switcher) but keeps the fonts and image waits from `capture`. Claude's call to keep baselines proportionate: Chromium projects capture every frame; Firefox and WebKit projects (`test.info().project.name` ends in `-firefox` or `-webkit`) capture only `theme === "default"`. Mode and narrow/wide come from the existing projects (light/dark × mobile 390 / desktop 1440).

A11y: docs pages (`/recipes/…`, default build, every preset × mode) are already covered by the main loop. Add a pass over every frame with `build === "scoped"` × `modes`, following the specimen pass (no `waitForTheme`), recording `theme` from the frame.

- [ ] **Step 1: Add both, run `npm run check:a11y`.** Expected: no new violations. A violation in a recipe is fixed in the snippet's markup, or the recipe becomes a gap (Task 5 rules).
- [ ] **Step 2: Check for concurrent sessions** (root `AGENTS.md`, shared working tree), then `npm run check:visual:update`. Inspect every new and changed image; `npm run baselines:status`.
- [ ] **Step 3: STOP. Report the images to the maintainer** and run `npm run baselines:push` only on their confirmation; then commit `tests/visual-baselines.json`.
- [ ] **Step 4: Commit** `test(recipes): visual and accessibility coverage for every recipe render`.

### Task 8: Context docs and final checks

**Files:**
- Modify: `docs/ai-context/file-map.md` ("Examples and isolated build comparison" section at line 82: becomes Recipes and Examples, naming `recipes.js`, `recipes/index.njk`, `recipes/recipe.njk`, `lab/recipe-frame.njk`, the `.docs-build-comparison` move to `package.md`); `docs/ai-context/architecture.md` only if it describes the old examples page.

- [ ] **Step 1: Update the context entries.**
- [ ] **Step 2: Run** `npm run lint && npm run build && npm run check:dist && npm run docs:build && npm run check:demo-boundary && npm run check:types`, then `npm run check:behavior`. Expected: all pass.
- [ ] **Step 3: Commit** `docs(ai-context): recipes and examples`.
