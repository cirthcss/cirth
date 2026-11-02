# Recipes and Examples: design

Issue: [#29](https://github.com/cirthcss/cirth/issues/29). Follow-up:
[#153](https://github.com/cirthcss/cirth/issues/153).
Status: draft, awaiting the maintainer's final read.

## Intent

Today `/examples/` is one long showcase of ten blocks. Issue #29 was reopened
because that is not the shape the docs need. The site should offer three
layers that a reader can walk from the top down:

```
Example (a whole application)  →  Recipe (one piece of it)  →  Component doc (API and controls)
```

- **Component docs** answer "what is this element and how do I control it":
  the base example, its states, its classes and tokens. They already exist.
- **Recipes** answer "how do I use it in a real case": a horizontal card, a
  product card with an image and a price, a sidebar. Each one is copied as a
  whole.
- **Examples** answer "what does Cirth look like in a working application,
  and where does Cirth stop and my server begin". The first one is the
  server-rendered CRUD application with htmx in #153.

The two people currently adopting Cirth run a Java backend that sends
templates and use Datastar for swaps. What they asked for is real output,
not only reference documentation, and a way to explore top-down: see the
whole page, find the piece they need, then read that component's doc.

Recipes have a second purpose: **they test the library**. Every recipe is
built from the shipped stylesheet alone. A recipe that cannot be built that
way has found a gap in Cirth, and the gap is recorded, not patched over. The
first one is already known: a clickable card has no way to say it is
interactive (hover, focus, cursor).

This issue (#29) delivers the Recipes page and the new, almost empty,
Examples page. #153 delivers the first example.

## Goals

1. A `/recipes/` index organised by component, with a context filter.
2. One page per recipe, with a live preview and its exact HTML.
3. The current ten blocks sorted by the recipe rule below: kept, split into
   recipes, or dropped.
4. A first set of new recipes, cards and navigation first.
5. Every gap a recipe exposes recorded as its own issue.
6. `/examples/` rebuilt as the home of complete applications, which for now
   announces the htmx CRUD example (#153) and nothing else.

## Non-goals

- The CRUD example itself, the Explore mode and any Datastar variant (#153
  and later).
- Turning the dashboard or checkout into complete examples. They may become
  examples later; not in this issue.
- Fixing the gaps the recipes find. An `interactive` card class, for
  instance, changes what a consumer can observe and needs a spec in
  `specs/` before it is built. #29 only records it.

## Anti-goals

These would make the work a failure even if it shipped:

- **Recipes that are whole pages.** Cirth gives building blocks, not finished
  pages to drop into a product. This is the opposite of Preline Blocks or
  Tailwind UI, and deliberately so.
- **A recipe that adds CSS.** No `<style>`, no `style=""`, no helper classes
  that are not in `cirth.min.css`. If a recipe needs one, it is a gap.
- **A recipe page that repeats the component doc.** A recipe shows a use of
  the component; it links to the doc for the API rather than restating it.

## The recipe rule

A recipe is **a piece of a page, never a page**. It has one parent component,
which decides the index section it lives in, and may use a few supporting
components. The test for its size: would someone copy it whole and keep it as
it is? If using it means deleting half of it, it is too big and should be
split.

## Recipes index: `/recipes/`

Agreed shape (mockup reviewed in the brainstorm):

- An intro, then a row of filter chips: **All**, **Marketing**,
  **Application UI**, **E-commerce**, **Blog & articles**.
- One section per parent component (Card, Form, Table, Navigation,
  Accordion…). Each section heading shows the number of recipes and links to
  the component doc.
- Inside a section, a grid of recipe cards: a thumbnail, the recipe name and
  its context tags. Each card links to the recipe page.

Calls made by Claude during the brainstorm, not explicitly confirmed:

- A recipe can carry more than one context (a profile card is both
  Marketing and Application UI).
- Filtering hides the cards that do not match and any section left empty.
  With scripting unavailable, every recipe shows (the filter is an
  enhancement).
- Thumbnails are the real recipe rendered small, not static images, so they
  follow theme and preset like everything else on the site.

## Recipe page: `/recipes/<slug>/`

- Breadcrumb back to its section of the index, a title and one or two
  sentences on what the recipe is for.
- **Preview** and **HTML** views of the same markup, rendered through the
  existing `demo` shortcode, so the copied HTML is the HTML on screen.
- A **Uses** list linking each component to its doc (the `uses` field the
  current `_data/examples.js` already has).
- **Related recipes**: the other recipes in the same section.

- A **width control** on the preview (narrow, medium, wide), so a recipe
  that reflows (the horizontal card stacking) can be seen doing so.
  Confirmed by the maintainer and in scope now, because it is also a test:
  a recipe that breaks at one of the widths has found a gap. Cirth's layout
  uses no viewport breakpoints, so resizing the preview container is
  enough; no iframe is needed.
- The HTML view uses the site's existing copy button.

## Sorting the current blocks

The rule applied to today's ten blocks. The user confirmed the rule and the
navigation split; the rest is Claude's reading of the block titles and should
be checked against the markup.

| Block | Fate |
|---|---|
| Sign in | Recipe (Form) |
| Data table | Recipe (Table) |
| Pricing | Recipe (Table or Card, whichever its markup leads with) |
| Profile | Recipe (Card) |
| FAQ | Recipe (Accordion) |
| App navigation | Split: **Navbar** and **Sidebar** recipes (Navigation). The surrounding application shell is dropped; the CRUD example will show it. |
| Dashboard | Split into the pieces that pass the rule (metric card, for instance). The full screen is dropped. |
| Checkout | Split: order summary (Card), payment form (Form). The full screen is dropped. |
| Settings | Split into settings form sections, or kept if it already is one section. |
| Article | Split: article header or article card (Blog & articles). |

## Infrastructure first, content after

The maintainer prefers to have all the infrastructure in place and let the
content follow. So the first delivery is complete on structure (index,
filters, recipe page, width control, the "coming soon" state below, the new
Examples page) and partial on content: the blocks that already pass the
rule, the navbar and sidebar, and whichever new card recipes build cleanly.
The rest arrives in later changes without touching the infrastructure.

New recipes, cards first since they are the clearest case of recipe versus
doc: horizontal card, vertical card, product card with image and price,
article card. Then the navbar and sidebar from the split above.

## Gaps

Rule agreed with the maintainer: a recipe may compose classes that already
ship (`.row` inside an `<article>`, say) when the result is clean. When the
composition stops working, needs a workaround, or becomes too complex, the
recipe is deferred instead:

- it appears in the index as a **coming soon** card, with its name and
  contexts, linking to the issue that blocks it, and no recipe page yet;
- a GitHub issue records the gap, linked from #29, naming the recipe and
  what was missing.

No recipe ships degraded or with a workaround. Two gaps are expected from
the start: an interactive (clickable) card with hover and focus, and an
image that reaches the card's edges (`src/components/_card.scss` has only
header and footer bands today). The horizontal card is expected to build
cleanly from existing layout classes; the builder confirms or defers it.

## Examples page: `/examples/`

Rebuilt as the home of complete applications. For now it holds only an
announcement of the htmx CRUD example (#153): what it will show and that it
is coming, plus a pointer to Recipes. The ten blocks move out (above).

The "One interface, four builds" section (`#builds`, the four `/lab/*`
iframes) is not an example of an application; it compares builds. Claude's
call: it moves to `/package/` ("Package and builds"), next to "Choose a
build", keeping `.docs-build-comparison` and the `/lab/` pages as they are.

## Links and navigation

Claude's calls:

- Recipes gets its own top-nav and footer entry, next to Examples.
- Links that promise "complete screens" or "browse examples" today (home
  hero and home "Browse examples" button, `index.md` hero, `why-cirth.md`,
  `404.njk`) point to Recipes, since that is where the screens now live.
  `tests/docs-stack.spec.js` assertions on those links change with them.
- Old anchors (`/examples/#application`, `#forms`, `#content`) cannot use
  `nav.redirects`, because `/examples/` still exists. The announcement page
  links to Recipes instead; no fragment forwarding.

## Build and theme scope

Decided by the maintainer: every recipe is guaranteed to work in

- the **default** build (`cirth.min.css`) and the **scoped** build
  (`cirth.scoped.min.css`, which styles only inside `.cirth` and reads
  `data-theme` off that element);
- every **theme variant** the docs tests already know (`themeVariants` in
  `scripts/lib/docs-site.js`: default plus each preset in `src/presets/`,
  today Plain, Material and Metro), in **light and dark**.

The classless builds (`cirth.classless.min.css`,
`cirth.classless.scoped.min.css`) are out of scope: recipes use classes. The
Recipes intro says so once. A recipe that fails in any in-scope combination
is a gap under the rule above, not a recipe with a footnote.

## Recipes as the test surface

The maintainer's direction: over time, most visual and behaviour tests move
off the many near-identical docs pages and onto recipes and examples, which
exercise the library the way a consumer does. #29 does not move the existing
tests, but it builds the recipe infrastructure so that it can carry them:

- Each recipe can be rendered on its own, outside the docs chrome, under a
  chosen build, theme variant and mode, in the way `docs/src/pages/lab/*`
  already renders authentic builds (`labStylesheet`, `labScoped`; the scoped
  wrapper is `.cirth`). Something like `/recipes/<slug>/frame/` with the
  build, theme and mode as static URL variants, so no docs JavaScript is
  needed to reach a combination.
- The recipe page's live preview and the width control can use the same
  render, which also makes the width control honest about the build.
- Every recipe gets visual and accessibility coverage across the full
  in-scope matrix (2 builds x theme variants x 2 modes) from that render,
  not from full docs pages. The width control's three widths are part of
  that coverage.

The exact routing, how the matrix maps onto Playwright projects, and how to
keep the baseline count reasonable are left to the builder.

## Process boundaries

Claude's call: the plan stops at inspected visual changes and drafted gap
issues. Pushing baselines (`npm run baselines:push`, a public upload) and
filing the issues are confirmed with the maintainer at that moment, as the
root `AGENTS.md` requires for baselines.

The direction for #153, recorded so it is not lost:

- Few examples, each one deep.
- An **Explore** mode, off by default. When on, each region of the page is
  outlined with its name. Selecting one opens a panel with the HTML fragment
  the server returns for it, a link to its recipe, links to its component
  docs, and a line on who does what (Cirth draws the states such as
  `aria-busy`; htmx and the server do requests and swaps).
- htmx first; a Datastar variant possibly later.

## Constraints

- Docs architecture: `docs/AGENTS.md` and `docs/ai-context/`. The current
  page is `docs/src/pages/examples.njk` with data in
  `docs/src/_data/examples.js` and snippets in `docs/src/content/demos/`.
  Update `docs/ai-context/file-map.md` for the new files.
- Navigation: `docs/src/_data/nav.js` lists Examples in two places; Recipes
  needs an entry too.
- `tests/visual.spec.js` lists pages explicitly and captures them across 12
  projects. Every recipe page added there costs 12 baselines. The a11y audit
  covers every built page automatically.
- Visual baselines follow the workflow in the root `AGENTS.md`.
- No spec in `specs/` is needed for this issue: it is documentation. A gap
  fix that changes the stylesheet will need one.
- Prose rule from the root `AGENTS.md`: no em dash to build a sentence.

## Left to the builder

- The data shape for recipes (extend `_data/examples.js`, or a new
  `_data/recipes.js`) and how recipe pages are generated (Eleventy
  pagination is the obvious route).
- How the recipe render and its matrix are wired into `tests/visual.spec.js`
  and the a11y audit (see "Recipes as the test surface").
- Exact slugs, copy, and thumbnail sizing.
- The final list of pieces each oversized block is split into.
