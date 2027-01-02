# Documentation feature map

Use this to choose first files. Verify identifiers against current source.

## Product scope and API decisions

- Policy: root `AGENTS.md` and `specs/README.md`, "Scope and API review".
- Public explanation: `docs/src/pages/about.md`; contributor path:
  `.github/CONTRIBUTING.md`, API issue/PR templates and
  `docs/src/pages/contributions.md`.
- Direction: native defaults, few composition primitives, useful small utilities and
  application recipes; general need must justify every new class/token.
- API reduction: `specs/native-defaults-and-api-reduction.md` (branch
  implementation). Component pages describe the reduced API;
  removed names survive only in historical specs and Upgrading.
- Shared reviewer briefs and automatic trigger matrix: `agents/README.md` (CSS, token-and-surface, a11y, UX, editorial); no runtime-specific copies.

## Global page frame

- Primary: `docs/src/_includes/base.njk`
- Related: `docs/src/_includes/site-header.njk`, `docs/src/_includes/site-footer.njk`, `docs/src/_includes/search-dialog.njk`, `docs/src/styles/style.css`
- Locate and preserve: `pageTitle`, `firstHeading`, `#main-content`, skip link and early theme or preset scripts.
- Verify: `tests/docs-stack.spec.js`, `tests/baseline-consistency.spec.js`

## Page rendering and Markdown

- Primary: `docs/eleventy.config.js`
- Related: `docs/src/pages/**/*.md`, `docs/src/_includes/docs.njk`
- Locate and preserve: Markdown-it setup, `firstHeading`, `headings`, `outline`, `docsKind`; heading ids feed permalinks and outlines.
- Verify: `npm run docs:build`, `tests/docs-build-output.spec.js`

## Header and footer

- Primary: `docs/src/_includes/site-header.njk`, `site-footer.njk`
- Related: `docs/src/_includes/base.njk`, `docs/src/_data/nav.js`, `docs/src/_data/versions.js`, `docs/src/styles/style.css`
- Locate and preserve: `.docs-header`, `.docs-drawer`, `data-docs-version-select`, `.docs-footer`, `pageSection` (a top link's `section`: `aria-current="page"` on its page, `"true"` on the rest of its section), the controls list named Site appearance; content comes from nav and brand data.
- Verify: `tests/docs-stack.spec.js`, `tests/baseline-consistency.spec.js`

## Documentation overview

- Primary: `docs/src/pages/docs/index.md` (`/docs/`, the target of the header's Docs); `docs/src/pages/reference/index.md` (`/reference/`, generated from the `nav.js` groups marked `reference: true`)
- Related: `docs/src/_includes/docs.njk` (no outline below two headings; the rail's track stays empty, except under `wide`), `docs/eleventy.config.js` (`docsKind` returns `overview` for both), `docs/src/styles/style.css` (`.docs-layout-wide`, `.docs-destinations`, `li:target`, `.docs-reference-index`)
- Locate and preserve: a title, one sentence and six destinations, each one card link (`a.card` in `ul.grid`), same height, "Learn more" at the bottom; `#reference` on the Reference card as the alias of the old list; `/docs/` alone is `wide` (front matter): from 80rem it also takes the outline's track, its title and sentence keep the reference's start and measure, only the cards widen; `/reference/` keeps the reading column; no outline, no pager.
- Verify: `tests/docs-navigation.spec.js`

## Sidebar and documentation navigation

- Primary: `docs/src/_includes/docs.njk`
- Related: `docs/src/_includes/docs-nav.njk`, `docs/src/_data/nav.js`, `docs/eleventy.config.js`, `docs/src/styles/style.css`, `src/components/_nav.scss` (stacked nav, breadcrumb)
- Locate and preserve: `.docs-sidebar`, `.docs-mobile-nav`, `navTree`, `hasActiveItem`, `breadcrumb`, `cirth-nav-open`, `--docs-row` (a summary's padding is the row height less one line, split evenly); desktop and mobile share one tree; an `indexOnly` branch (Framework guides) is one link, `aria-current="true"` on its guides; the pager stays inside a group (`groupOrder`); the breadcrumb's roles are the library's, the shell sets only its place and size.
- Verify: `tests/docs-navigation.spec.js`, `tests/docs-stack.spec.js`

## Table of contents

- Primary: `docs/src/_includes/docs.njk`
- Related: `docs/src/_includes/docs-nav.njk`, `docs/eleventy.config.js`, `docs/src/styles/style.css`
- Locate and preserve: `pageOutline`, `.docs-toc-top`, `.docs-toc`, `data-toc-*`; rendered `h2` and `h3` elements are the source.
- Verify: `tests/docs-navigation.spec.js`, `tests/baseline-consistency.spec.js`

## Search

- Primary: `docs/public/search.js`
- Related: `docs/src/_includes/search-dialog.njk`, `docs/src/_includes/site-header.njk`, `scripts/build-pagefind.js`, `docs/src/styles/style.css`
- Locate and preserve: `data-docs-search-*`, `normalizePagefindQuery`, `loadPagefind`, `data-pagefind-body`, `searchTerms` front matter (rendered by `docs.njk` as `data-search-terms`, indexed through `data-pagefind-index-attrs`); current search excludes version archives. The dialog's panel is a `section.card` (`.docs-search-dialog > section`), as is the compact menu's (`.docs-drawer > section`).
- Verify: `tests/shell-overlays.spec.js`, `npm run docs:build`

## Responsive shell and mobile navigation

- Primary: `docs/src/styles/style.css`
- Related: `docs/src/_includes/site-header.njk`, `docs/src/_includes/docs.njk`, `docs/src/_includes/docs-nav.njk`
- Locate and preserve: Breakpoints, Drawer, Layout, Page outline and Index tree comments; JS and CSS share `64rem`, search also uses `30rem` height.
- Verify: `tests/docs-stack.spec.js`, `tests/docs-navigation.spec.js`, `tests/accessibility-resilience.spec.js`, `tests/visual.spec.js`

## Theme switching

- Primary: `docs/src/_includes/base.njk`
- Related: `docs/src/_includes/site-header.njk`, `docs/src/styles/style.css`, `docs/src/_includes/home.njk`
- Locate and preserve: `data-theme`, `cirth-theme`, `.docs-theme-toggle`; apply before paint and mirror inside home shadow copies.
- Verify: `tests/docs-stack.spec.js`, `tests/docs-home.spec.js`

## Preset switching

- Primary: `docs/src/_includes/base.njk`
- Related: `docs/src/_includes/site-header.njk`, `scripts/build-docs.js`, `scripts/lib/presets.js`, `docs/src/_includes/theme-swatches.njk` (Themes page accents, `themeAccents`)
- Locate and preserve: `cirth-preset`, `data-cirth-preset-select` (named Site preset), `#cirth-preset-stylesheet`; names come from `src/presets/`. A live example's own preset is the explorer's, below.
- Verify: `tests/docs-stack.spec.js`, `tests/docs-home.spec.js`

## Code blocks and package commands

- Primary: `docs/src/_includes/base.njk`
- Related: `docs/src/_includes/install.njk`, `docs/eleventy.config.js`, `docs/src/styles/style.css`
- Locate and preserve: `pre > button.copy`, `data-copy-status`, `data-docs-install`, `data-pm`; the shell's copy skips demos (the explorer copies those) and package choice is CSS-driven.
- Verify: `tests/docs-stack.spec.js`

## Live demos and source previews

- Primary: `docs/src/content/demos/<name>.html`
- Related: `docs/eleventy.config.js`, `docs/public/explorer.js`, `scripts/lib/preview-scope.js` and `scripts/build-docs.js` (`generated/preview/`), `docs/src/_includes/base.njk` (`data-docs-js`, the preview's default sheet), `docs/src/styles/style.css`, the calling page
- Locate and preserve: `demo`, `buildDemo`, `refuseListings`, `refuseDuplicateIds`, `.docs-demo*`, `.docs-demo-body`, `.docs-explorer*` (the view switch is Cirth's `fieldset.segmented`, the site sets only its size), `data-explorer*`, `data-preview-preset`; one snippet produces preview and code, a listing right after a demo fails the build, a duplicate snippet id fails the build, docs CSS cannot restyle the preview, and a preview's preset and scheme are moved library declarations, never written ones.
- Verify: `scripts/check-demo-boundary.js`, `tests/docs-boundary.spec.js` (copy parity and the local preset matrix), `tests/docs-explorer.spec.js`, `tests/docs-stack.spec.js`

## Foundations, Token reference and Patterns

- Primary: `docs/src/pages/foundations/`, `docs/src/pages/tokens.md`, `docs/src/pages/colors.md`, `docs/src/pages/patterns/`
- Related: `scripts/lib/token-reference.js`, `scripts/lib/measured-theme.js`, `docs/src/_data/foundations.js`, `docs/src/_includes/foundation-specimens.njk`, `docs/public/tokens.js`, `docs/src/content/demos/pattern-*.html`, `docs/eleventy.config.js` (`tokenName`, `tokenValue`, the demo `still` option)
- Locate and preserve: `## Complete property inventory` and the literal token names in its rows, `tokenTools` front matter, `data-docs-token-filter`, `data-token-live`, `data-token-copy`; values come from `dist/tokens`, never typed into Markdown.
- Verify: `tests/surface-derivation.spec.js`, `npm run docs:build`, `npm run check:doc-links`

## Examples, Recipes and isolated build comparison

- Primary: `docs/src/pages/examples.njk` and `docs/src/pages/recipes/index.njk` (coming-soon pages with Cirth's notice; the catalog was removed on 2026-12-01 and is being rebuilt for application interfaces), `docs/src/pages/package.md` (build comparison)
- Related: `docs/src/_data/crud.js`, `docs/src/pages/examples/crud.njk`, `docs/src/content/demos/crud-*.html`, `docs/src/_includes/lab-ui.njk`, `docs/src/pages/lab/*.njk`, `scripts/build-docs.js`
- Locate and preserve: the `source` and `snippet` shortcodes, `.docs-build-comparison`, `labStylesheet`, `labScoped`, `labClassless`. Atlas snippets remain drafts: its renderer and `scripts/check-a11y.js` read the empty `crud.publishedScreens` list. `crud.screens` retains the source registry. Lab frames load authentic builds only. `docs/public/images/recipes/hills.svg` is a demo image, not a recipe.
- Verify: `tests/docs-recipes.spec.js` (both coming-soon pages, nothing of the old catalog published or linked, unpublished CRUD drafts, header and footer links), `tests/docs-boundary.spec.js`, `tests/visual.spec.js`, `npm run check:a11y`

## Home page interactions

- Primary: `docs/src/_includes/home.njk`
- Related: `docs/src/styles/home.css`, `docs/src/_data/themeDemo.js`, `docs/src/_data/frameworks.js`, `scripts/lib/markup-benchmark.js`
- Locate and preserve: `data-docs-facts`, `data-docs-story`, `data-docs-theme`, `data-docs-compare`, shadow roots; no-script and reduced-motion states stay complete.
- Verify: `tests/docs-home.spec.js`, `tests/docs-stack.spec.js`, `tests/visual.spec.js`

## Framework guides

- Primary: `docs/src/_data/frameworks.js`
- Related: `docs/src/_data/nav.js`, `docs/src/_includes/install.njk`, `docs/src/_includes/docs.njk`, `docs/src/pages/installation/*.md`
- Locate and preserve: `groups`, `byId`, `featured`, `frameworkGuide`, `guideGrid`; registry owns metadata, evidence, pipelines and logo provenance.
- Verify: `tests/docs-integrations.spec.js`, `tests/docs-navigation.spec.js`

## Documentation styling

- Primary: `docs/src/styles/style.css`
- Related: shell templates, `scripts/build-docs.js`, `docs/src/styles/home.css`
- Locate and preserve: stable section comments, `.docs-*`, root `--docs-*`; generated Cirth imports first and selector specificity follows template structure.
- Verify: `scripts/check-demo-boundary.js`, `tests/docs-stack.spec.js`, `tests/baseline-consistency.spec.js`, `tests/accessibility-resilience.spec.js`

## Build and generated assets

- Primary: `scripts/build-docs.js`
- Related: `docs/eleventy.config.js`, `package.json`, `scripts/build-pagefind.js`, `scripts/lib/build-output.js`
- Locate and preserve: `variants`, `docs:assets`, `docs:build`, `cirth-docs.css`, `cirth-lab-*.css`; generated styles and `docs/dist/` stay ignored.
- Verify: `tests/docs-build-output.spec.js`, `npm run docs:build`

## Versioning, previews and redirects

- Primary: `docs/src/_data/versions.js`
- Related: `docs/versions/`, `scripts/archive-docs.js`, `scripts/lib/docs-site.js`, `.github/workflows/deploy-docs.yml`, `docs/src/_data/nav.js`, `docs/src/pages/moved.njk`
- Locate and preserve: `lines`, `isNext`, `DOCS_VARIANT`, `docsPathPrefix`, `nav.redirects`; archives are frozen, and redirect fragments may need maps.
- Verify: `tests/docs-navigation.spec.js`, `tests/doc-links.spec.js`
