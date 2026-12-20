---
layout: docs.njk
description: Add Cirth from a CDN or package manager, load its global CSS, verify the result and continue to the guide for your stack.
---
{% from "install.njk" import packageManagers %}

# Installation

Load Cirth, check that it is active, then continue with your stack. The
four steps of the quickstart are enough to install it; the sections after
them explain each part and can wait.

## Quickstart

### 1. Load the stylesheet

For a plain page, link it from the CDN, as the page in the next step does.
In a project with a build tool, [install the package](#package-manager)
and import it once instead.

### 2. Save a page

Save this page as `index.html` and open it in a browser:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Cirth quickstart</title>
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/@cirthcss/cirth@0.17.0/dist/cirth.min.css"
      integrity="sha384-nOepR3J7MR5xFmRtPzlbl5vNrfR0CoY/J3mmieajPP1SOI0GHzrZsEpGymO0avwr"
      crossorigin="anonymous">
  </head>
  <body>
    <main class="container">
      <article>
        <header>
          <h1>Project notes</h1>
        </header>
        <p>Cirth is loaded. This article has a surface, spacing and typography.</p>
        <button type="button">Create note</button>
      </article>
    </main>
  </body>
</html>
```

### 3. Check the result

You should see a centred content area, a raised article, a clear heading
and a filled accent button:

{% demo "installation-quickstart" %}

If the page looks like plain browser HTML instead, see
[Common problems](#common-problems).

### 4. Continue

In a framework or a server stack, its [guide](/framework-guides) shows
where global CSS goes and how to build for production. Otherwise the
[reference](/reference/) has the page for each HTML element, form control,
component, layout class and utility, and the
[documentation overview](/docs/) leads to customization and recipes.

## Prerequisites

You need an HTML page that you can edit, or a project with a documented place
for global CSS. Global CSS means a stylesheet whose rules can apply across
the page, rather than styles isolated to one component.

Your users' browsers must also meet the
[support floor](/compatibility#browser-support). Cirth has no legacy-browser
bundle.

## Choose a loading method

Use the CDN for a plain page or a quick evaluation. Use a package manager
when your project already has a build tool and dependency manifest.

A package manager such as npm, pnpm, Yarn or Bun downloads project
dependencies and records them in a manifest. A lockfile records the exact
version selected for repeatable installs. Pinning a version means requesting
one exact release instead of a moving tag or version range.

## CDN

The [quickstart](#quickstart) page loads Cirth from a CDN with the `link`
element in its `head`. Copy that element into the `head` of your own page.

The `head` is the part of an HTML document that contains metadata and
resources for the page. It appears before the `body`, which contains the
visible content.

`rel="stylesheet"` tells the browser that the linked resource is CSS.
The URL includes `@{{ release.version }}`, so it is pinned to this release.
`integrity` contains a digest of the expected file. The browser refuses a
different response. `crossorigin="anonymous"` lets the browser perform
that integrity check for the cross-origin CDN request without sending
credentials.

Keep the version and the integrity value together. The
[delivery guide](/delivery#subresource-integrity) covers advanced CDN use,
self-hosting and caching.

## Package manager

Install the package from your project directory:

{{ packageManagers("main") }}

Commit the dependency manifest and lockfile produced by your package
manager. If your project requires an exact dependency declaration, use that
package manager's exact-version option and follow your repository policy.

Import the default build once at the entry point where the project loads
global CSS:

```js
import "@cirthcss/cirth";
```

If your tool resolves package imports from a stylesheet, this is equivalent:

```css
@import "@cirthcss/cirth";
```

The import tells the build tool to include Cirth's compiled CSS in the
application's stylesheet. It does not load any JavaScript. Your stack may
require global CSS to be imported from one specific layout or entry file, so
use its [framework guide](/framework-guides) when available.

## Minimal page

The quickstart page is the smallest complete page that shows Cirth at work.
`<!doctype html>` selects modern HTML parsing. The viewport metadata lets
the layout use the device width on phones. `main` identifies the page's
primary content, `article` groups the self-contained panel, and
`.container` is an optional Cirth layout class that limits line length and
adds responsive side spacing.

With a package manager, leave the `link` element out: the import from the
previous section loads the same stylesheet through your build.

## Expected result

The page looks like the [quickstart](#quickstart) preview: a centred content
area, a raised article surface, a clear heading and a filled accent button.
Those are Cirth styles; the browser's unstyled versions look different.

## Verify that Cirth is active

Open the browser's developer console and run:

```js
getComputedStyle(document.documentElement)
  .getPropertyValue("--cirth-primary")
  .trim()
```

A non-empty value confirms that the default build's root tokens are present.
If the value is empty, inspect the Network panel for a failed CDN request or
inspect the production bundle for the package import.

This check shows that the stylesheet loaded. It does not show that a
scoped build covers a particular element, or that another stylesheet has
not overridden a rule.

## Advanced builds

Start with `@cirthcss/cirth`. Choose a different build only when you do not
want Cirth's optional classes, or when Cirth should not style the whole
page:

- **classless** removes optional component and layout classes, except for the
  `.no-cirth` exclusion marker;
- **scoped** styles content and components only inside `.cirth`;
- **classless scoped** combines those two constraints.

[Package and builds](/package#screen-builds) lists every entry point,
file, preset and token JSON document.

## Guides

The [Framework guides](/framework-guides) index covers
{{ frameworks.count }} build tools, application frameworks, server stacks,
static site generators and desktop environments. Each guide shows the exact
global-CSS location, production build command and any required CSS target.

If your tool is not listed, import the package through its documented
global-CSS mechanism and follow the production checks in
[Compatibility](/compatibility#bundlers-and-css-pipelines).

## Common problems

### The page still looks unstyled

- For the CDN method, confirm that the `link` is in `head` and that its
  request returns HTTP 200.
- For a bundled project, confirm that the file containing the import is
  reachable from the application entry point.
- Check the console for an integrity error. A mismatched version and hash
  causes the browser to reject the CDN response.

### Development works but production differs

Build tools can process CSS differently for production. Inspect the emitted
file for `light-dark(` and follow
[If your build transpiles CSS](/compatibility#if-your-build-transpiles-css).

### Only part of the page is styled

If you selected a scoped build, place the content inside a `.cirth`
wrapper. If you selected a classless build, optional classes such as
`.container` and `.grid` are intentionally unavailable.

## Next steps

- [Reference](/reference/): the page for each HTML element, form control,
  component, layout class and utility.
- [Customization](/customization): change colour, type, spacing and motion.
- [Examples](/examples): a complete application built with the documented
  elements, coming soon.

Each example in this documentation shows a preview and its code, with a
Copy button. The dark switch and the **Preset** menu above a preview change
that preview only: the copied code is the same in every preset and scheme.
To give your page a preset's look, load its stylesheet after Cirth, for
example `presets/material.min.css` ([Presets](/presets)). The scheme
follows the reader's setting, or `data-theme` on the root element
([Light, dark and increased contrast](/customization#light-dark-and-increased-contrast)).

### Before shipping

- [Compatibility](/compatibility): the browser floor and what your CSS
  pipeline must keep.
- [Accessibility and user preferences](/guides/accessibility): what Cirth
  tests, and what your content and application still own.
- [Package and builds](/package): which build to load and which files ship.
- [Upgrading](/upgrading): what changes from one version to the next.
