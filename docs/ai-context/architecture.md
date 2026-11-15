# Documentation architecture

Product direction is defined in root `AGENTS.md` and `specs/README.md`:
good native HTML defaults, few composition primitives, small utilities for frequent needs and recipes for
application patterns. New core classes/tokens need a demonstrated general
need after comparing smaller alternatives.
`specs/native-defaults-and-api-reduction.md` owns the reduced table and
action API (branch implementation): native control cells and card footers
of commands, the table card as the one data-table container, `.toolbar` as
layout only, and sticky headings as an application recipe in
`docs/src/content/demos/pattern-sticky-table.html`, which carries its own
CSS and script and is tested by `tests/table-sticky-recipe.spec.js`.

Use this for cross-file relationships and constraints. Use `file-map.md` to
choose an entry point. Current source remains authoritative.

Shorthand basenames resolve under `docs/src/_includes/`, `_data/`, `pages/`
or `styles/` according to their role; `public/` is under `docs/`.

## Rendering pipeline

- `docs/eleventy.config.js` reads pages from `docs/src/pages/`, includes
  from `docs/src/_includes/` and data from `docs/src/_data/`; output goes
  to ignored `docs/dist/`.
- Markdown runs Nunjucks before Markdown-it. HTML and Nunjucks pages also run
  Nunjucks. Front matter selects `docs.njk`, `home.njk`, `base.njk`, or
  `layout: false` for isolated targets.
- Markdown-it enables authored HTML, build-time highlighting, GitHub-style
  `h2` to `h4` anchors and keyboard-scrollable table wrappers.
- `base.njk` derives a missing title from the first rendered `h1`, loads
  assets, and composes the header, page content, footer and search dialog.
  `docs.njk` adds navigation, breadcrumbs, pagination and page outlines.
- The `demo` shortcode emits a marker that survives Markdown. The
  `cirth-demos` transform replaces it with the demo explorer (toolbar, live
  preview, highlighted code) after rendering, numbering the demos of the
  page so radio names are unique, and refuses a page where a snippet id is
  declared twice (`refuseDuplicateIds`).
- `EleventyHtmlBasePlugin` applies the active `pathPrefix` to root-relative
  URLs. A safe pre-build hook cleans only the reported output; a post-build
  hook creates Pagefind in that same output.

## Data and page ownership

- `nav.js` owns top navigation, sidebar, redirects, footer, reading order
  and pager. Filesystem order never defines navigation. Docs opens the
  overview, `pages/docs/index.md` (`/docs/`). The pager leads to a page's
  neighbours in its own group (`groupOrder`); Foundations' pages read in
  order inside their group; Framework guides is `indexOnly`, so the
  sidebar lists the index alone and each guide leads back to it and on to
  its `after` (the Reference index); the overview and the Reference index
  are kept out (`pager: false`). A group with `reference: true` is part of
  the reference: `pages/reference/index.md` lists its pages from `nav.js`.
- `frameworks.js` is the integration-guide registry. It feeds navigation,
  guide pages, the framework index, compatibility, the home orbit and logo
  attribution. The `frameworkGuide` filter adds each guide's only `h1`,
  project card, numbered steps and evidence note.
- `crud.js` retains the draft Atlas screens in `screens`, each a snippet in
  `content/demos/crud-*.html`. `publishedScreens` is deliberately empty:
  `pages/examples/crud.njk` paginates only that publication list, so no
  draft routes are emitted. `check-a11y.js` uses the same publication list.
  The maintainer will revisit the example. `themeDemo.js` owns
  the home theme sequence. `versions.js` owns documentation lines and
  unreleased-preview state.
- Eleventy global data reads canonical project sources for build and token
  measurements, browser targets, presets, documented version, brand assets
  and benchmark results. Some measurements are null without root `dist/`.
- Foundations (`pages/foundations/`, plus `colors.md`) and the Token
  reference take values from `scripts/lib/token-reference.js`: defaults per
  scheme from `dist/tokens/*.json` (absent without a build, and the pages
  say so) and each token's readers from the `var(--cirth-…)` uses in
  `src/` outside the theme. The `tokenName` and `tokenValue` filters print
  them; `_data/foundations.js` holds the curated roles, meanings and
  contexts, and reads each token's kind from the inventory in `tokens.md`,
  the one place that classifies every token. `tests/surface-derivation.spec.js`
  holds that inventory to the public builds, so its rows keep the literal
  token names. `public/tokens.js`, loaded where front matter sets
  `tokenTools`, adds the inventory filter, the live value in the chosen
  scheme and preset, and copy buttons; without it every token stays
  readable and reachable from the outline.
- Patterns (`pages/patterns/`) teach tasks with server-rendered snippets
  from `content/demos/pattern-*.html`; Recipes stays the catalogue. A
  recipe declares `requires`: `cirth` (the snippet is HTML on the shipped
  stylesheet) or `application` (the snippet also carries its own CSS or
  script, complete, so the copied source includes it). Application code is
  not a gap in Cirth and does not by itself justify core API; docs CSS
  never stands in for either kind.
- `pages/moved.njk` paginates `nav.redirects`. Forwarders preserve mapped
  or unchanged fragments and stay outside search, collections and audits.

## Layout and responsive shell

- `base.njk` owns the document frame. `site-header.njk` and
  `site-footer.njk` own site chrome. `docs.njk` owns the sidebar, reading
  column and table-of-contents rail.
- `docs-nav.njk` renders one `nav.sidebar` tree into desktop and mobile
  containers, plus both outline forms. The pager follows `nav.pager`, not
  the nested sidebar or filesystem. `aria-current="page"` marks the page;
  `"true"` marks the section holding it (an index on its guides, Docs or
  Recipes in the header, from `site-header.njk`'s `pageSection`).
- A page with fewer than two `h2`/`h3` headings has no outline. Above
  `80rem` the grid keeps the outline's track anyway, empty, so every page's
  column has the same place and width.
- At `64rem`, rails and desktop header controls appear. Below it, header
  JavaScript moves the one control set into a modal drawer. Its media query
  must remain identical to the CSS query.
- At `80rem`, the outline moves from a top disclosure to its own rail.
  Other stable boundaries are `48rem`, `36rem` and `22.5rem`; search
  also fills the viewport at heights at or below `30rem`.
- Desktop rails are sticky, scroll internally, stop before the footer and
  reveal active items without changing document scroll. Mobile surfaces use
  safe-area insets.

## Styling boundary

- `style.css` first imports generated `cirth-docs.css`, the real default
  Cirth build plus print. Later rules own only docs chrome and layout.
- The shell consumes public `--cirth-*` tokens. Root `--docs-*` tokens are
  limited to shell and reading widths, header height, rail dimensions,
  chrome radius, index title size and the saved Cirth line height;
  `home.css` reads the header height from them.
- Generic behaviour belongs to the library, not the shell. A `nav` inside
  `aside` or `details` is stacked by Cirth (rows, inline-start current
  marker, inset focus ring); the drawer and the pager lay out their own
  navs. Transitions are built from `--cirth-transition`, which Cirth zeroes
  under reduced motion, so they need no media query of their own.
- Navigate the file by its stable section comments: Header, Search dialog,
  Header controls, Drawer, Layout, Page outline, Pagination, Footer, Prose
  and code, Brand and color pages, Content column, Live examples, Index tree,
  Plates, Navigation lists and guides, Breadcrumb, Framework guide page,
  Examples page and Print.
- Template structure and CSS specificity are coupled. Preserve source comments
  explaining specificity, focus, reduced motion, forced colors, safe areas
  and divided-grid strokes.
- Docs CSS must not restyle Cirth components inside `.docs-demo-preview`.
  Direct-child prose selectors, the theme moved onto each preview and the
  demo-boundary checks enforce the separation.
- `home.css` loads after shared styles. Its base state is complete without
  JavaScript; `home.njk` adds held scenes and motion only where allowed.

## Interaction ownership

| Behavior | Owner | Coupled contract |
| --- | --- | --- |
| Theme (Site appearance) | `base.njk`, `site-header.njk` | `html[data-theme]`, `cirth-theme`, `.docs-theme-toggle` ("Dark site") |
| Preset (Site appearance) | `base.njk` | `data-cirth-preset-select` ("Site preset"), generated preset link |
| Mobile site menu | `site-header.njk` | `.docs-drawer`, header controls, `64rem` query |
| Sidebar state | `docs.njk` | `docs-nav.njk`, `nav.sidebar`, `cirth-nav-open` |
| Outline spy | `docs.njk` | `headings` and `outline` filters, `data-toc-*` |
| Search | `search-dialog.njk`, `public/search.js` | header trigger, Pagefind, `data-pagefind-body` |
| Copy and package choice | `base.njk` | code blocks outside demos, `install.njk`, local storage |
| Demo explorer | `public/explorer.js` | `buildDemo`, the preview's own preset and scheme, copy, `data-copy-status`; `base.njk` sets `data-docs-js` before paint and links `generated/preview/default.css` |
| Home scenes | `home.njk` | `home.css`, theme, benchmark and framework data |
| Specimen controls | owning specimen include | `framework-specimen.njk`, `surface-matrix.njk` |

Search and menu use native modal dialogs; navigation and outlines use native
`details`. Most demos rely on native HTML and no script. Cirth itself ships
no JavaScript; these scripts belong to docs chrome or maintained specimens.

## Demo and isolated rendering

- Demo source lives once in `docs/src/content/demos/<name>.html`. The
  shortcode injects the same bytes into the preview and the code panel, so
  the copied code reproduces the preview. Options are space-separated:
  `narrow` changes stage padding, never the example; `still`, with a third
  argument naming the request, shows the page a server would return as an
  inert preview under that caption (a POST answer the static site cannot
  give); an unknown option, or a still without its caption, fails the
  build. An HTML listing written right after a demo fails the build too
  (`refuseListings`): the markup belongs in the snippet, so preview and
  source cannot diverge.
- The explorer (`figure.docs-demo.docs-explorer[data-explorer]`): tools on
  the page in two groups (the View radio group and Copy; then the Dark
  preview switch between a sun and a moon, and the Preview preset select),
  then a thin frame drawn on the preview and on the code panel. The tools
  are left out of the search index (`data-pagefind-ignore`). The View switch is radios and `:has()` in `style.css`, so it works
  without script; the other tools carry `data-explorer-js` and are drawn
  only once `base.njk` has set `data-docs-js`. `explorer.js` gives each
  preview the site's scheme and Default at load, then only that preview's
  controls change it (`data-theme`, `data-preview-preset`), never the root,
  other examples or storage. Copy hands over the code's `textContent`;
  a note beside the tools says what a page needs to match a preset or
  scheme chosen for the preview. Design, contract and evidence:
  [`../demo-explorer-design.md`](../demo-explorer-design.md).
- Isolation is light DOM. `scripts/lib/preview-scope.js` moves the
  compiled theme's root, scheme and body rules (selectors only) onto the
  preview and its `.docs-demo-body`; `scripts/build-docs.js` writes
  `generated/preview/default.css` (always restored) and one sheet per
  preset (fetched on first choice). The site's global preset never
  reaches a preview.
- A live demo with a form (a dialog's form aside) or with links that only
  change the query gets a `p.docs-demo-caption.docs-demo-note` under its
  preview from `demoNote` in the shortcode, saying this site has no server
  and what using it does here; `tests/docs-boundary.spec.js` reads every
  built page's DOM for a silent one. A demo that shows a server's response
  (a page after a request) is a `still` instead; a form shown for its
  fields stays live, with the note.
- A Recipes card's media is a picture, two `img` (light, dark) in the
  card's `header > figure`, which Cirth draws at the card's edges;
  `style.css` shows the one of the site's scheme. The pictures are taken by
  `scripts/capture-recipes.js` (`npm run docs:recipe-previews`, after a
  docs build) from `/lab/recipes/<slug>/default/default/`, framed by
  `preview: { viewport, width, offset, alt }` in
  `docs/src/_data/recipes.js`, and recorded in
  `docs/public/images/recipes/previews/previews.json` with the snippet's and
  the stylesheet's SHA-256; `tests/docs-recipes.spec.js` fails on a stale
  one. The catalogue's filter is a plain radio group laid in a wrapping
  line by `style.css`, not a segmented control: five options in a
  segmented column took 248px on a phone.
- The preview's canvas, ink, type and rhythm are the moved theme's; the
  site sets only the stage padding and its horizontal clip.
  `tests/docs-boundary.spec.js` copies every demo's source through the
  explorer's copy button and compares it with the preview under
  `dist/cirth.min.css`, and holds every local preset and scheme to the
  distributed sheets under a site in another preset and scheme;
  `tests/docs-explorer.spec.js` covers the tools and their state.
- `examples.njk` announces the CRUD application as "Coming soon" and links
  to Recipes. Atlas is absent from the home and the public route output.
  The build
  comparison on the Package page uses layout-free `/lab/` pages. `lab-ui.njk` loads one
  authentic build, wraps scoped variants in `.cirth`, omits `.container`
  for classless variants and keeps the iframe body inert.
- Home preset and theme comparisons use declarative shadow roots and scoped
  Cirth. Host docs styles, theme and preset must not leak into those copies;
  scheme state belongs on the inner `.cirth`.

## Assets, search, versions and deployment

- `npm run docs:assets` runs `scripts/build-docs.js`, producing
  `cirth-docs.css`, four lab builds and presets under ignored
  `docs/src/styles/generated/`, and pruning generated files whose source is
  gone. The Themes page reads each accent from these files
  (`themeAccents`, rendered by `theme-swatches.njk`).
- `npm run docs:build` builds assets, runs Eleventy and checks links.
  `docs/public/`, authored styles, generated styles and frozen versions are
  passthrough inputs. Root `npm run build` supplies `dist/` measurements.
- Pagefind indexes current-site HTML individually and excludes copied
  archives. `public/search.js` loads it lazily.
- Built-site tools use `scripts/lib/docs-site.js` to enumerate pages, serve
  output and snapshot `docs/dist/` before long checks. Archives, redirects,
  lab pages and capture routes are excluded from normal enumeration.
- `docs/versions/` contains tracked, frozen sites created only at a breaking
  documentation line. `scripts/archive-docs.js` builds the ending tag in a
  detached worktree. Normal maintenance never rebuilds an archive.
- Deployment always builds `master` at the site root and separately builds
  `develop` under `/next/` with `DOCS_VARIANT=next`. `docsPathPrefix()`
  is shared by Eleventy and link checking.

## Verification boundaries

- Root `AGENTS.md` is mandatory. Check selection is documented canonically
  under Quality gates in `docs/src/pages/contributions.md`.
- `docs:build` covers generation, Pagefind and built links. Source links,
  demo isolation and other static checks also run through `npm run lint`.
- Relevant suites are mapped by feature in `file-map.md`.
  `check:behavior`, `check:a11y`, `check:visual` and the dead-CSS audit
  are broad or long-running; select them only after identifying the subsystem
  and follow the shared-working-tree rules before starting.
