---
layout: docs.njk
description: Reference for every published Cirth build, package export, generated file, preset and token JSON document.
---

# Package and builds

`@cirthcss/cirth` publishes compiled CSS, token JSON and package metadata.
It does not publish a JavaScript runtime or a Sass API.

Start with the default entry point:

```js
import "@cirthcss/cirth";
```

Choose another entry point only when you do not want Cirth's optional
classes, when Cirth should style only part of the page, or when you need a
companion file.

## Screen builds

All four screen builds come from the same source and expose the same token
system.

| Build | Package import | Minified file | Use it when |
| --- | --- | --- | --- |
| Default | `@cirthcss/cirth` | `dist/cirth.min.css` | Cirth styles the whole page and its optional classes are useful |
| Classless | `@cirthcss/cirth/classless` | `dist/cirth.classless.min.css` | You want semantic-element styling without Cirth's optional component and layout classes |
| Scoped | `@cirthcss/cirth/scoped` | `dist/cirth.scoped.min.css` | Only content inside a `.cirth` wrapper should opt in |
| Classless scoped | `@cirthcss/cirth/classless/scoped` | `dist/cirth.classless.scoped.min.css` | You need both constraints |

The classless builds keep one class, `.no-cirth`, which excludes an
element and its content from Cirth's content, form and component styles.
So not every selector in them is free of classes. They are for application
screens written without classes: forms, tables, dialogs, disclosures and
navigation. A page of running text written without classes loads the
[editorial layer](/editorial) as well and puts `class="editorial"` on
`html` or on a region: the one class such a page uses, from its own
stylesheet, which serves the classless builds as it serves the others.

Two native defaults matter most without classes, and hold in every build.
A button with `command="close"` or `command="request-close"`, which closes
a dialog without submitting it, is drawn as the neutral button, so a
confirmation keeps one filled action. A `figure` that holds a table, and
at most its `figcaption`, scrolls the table sideways instead of widening
the page; give it `tabindex="0"` so a keyboard can scroll it.

The scoped builds require a wrapper:

```html
<section class="cirth">
  <h1>Scoped application</h1>
  <button type="button">Save</button>
</section>
```

The scoped builds set the theme tokens on that wrapper. To change a token
for one region, set it on `.cirth` or on an element inside it. Read
[Using Cirth with existing CSS](/guides/existing-css) before mixing the
scoped build with third-party styles.

## Package exports

These are the public paths declared by the package manifest:

| Export | Resolves to |
| --- | --- |
| `@cirthcss/cirth` | `dist/cirth.min.css` |
| `@cirthcss/cirth/classless` | `dist/cirth.classless.min.css` |
| `@cirthcss/cirth/scoped` | `dist/cirth.scoped.min.css` |
| `@cirthcss/cirth/classless/scoped` | `dist/cirth.classless.scoped.min.css` |
| `@cirthcss/cirth/editorial` | `dist/cirth.editorial.min.css` |
| `@cirthcss/cirth/presets/material` | `dist/presets/material.min.css` |
| `@cirthcss/cirth/presets/metro` | `dist/presets/metro.min.css` |
| `@cirthcss/cirth/tokens/light` | `dist/tokens/light.tokens.json` |
| `@cirthcss/cirth/tokens/dark` | `dist/tokens/dark.tokens.json` |
| `@cirthcss/cirth/package.json` | `package.json` |

Two wildcard exports give direct access to files:
`@cirthcss/cirth/presets/*` maps to `dist/presets/*`, and
`@cirthcss/cirth/dist/*` maps to `dist/*`. When a named path above exists,
use it: it says what you load and does not depend on a file name.

## Companion files

### Print

There is no print stylesheet to add: every build carries its print rules
since v0.17.0. The `./print` exports and the `cirth.print*` files were
removed in that version; [Upgrading](/upgrading#print-is-part-of-every-build-the-print-stylesheets-are-removed)
says what to delete. The [Print](/utilities/print) page documents what the
print rules change.

### Presets

Presets override tokens and must load after a screen build:

```css
@import "@cirthcss/cirth";
@import "@cirthcss/cirth/presets/material";
```

The maintained presets are `material` and `metro`.
[Presets](/presets) documents their visual choices, limitations and font
requirements. A preset is not a separate component build.

### Editorial layer

The editorial layer is one class, `.editorial`, that gives a site or a
region of it larger text and a looser rhythm for pages people read. Load it after a screen build and
any preset:

```css
@import "@cirthcss/cirth";
@import "@cirthcss/cirth/editorial";
```

[Editorial layer](/editorial) documents what it changes.

### Token JSON

The `light` and `dark` JSON exports list the root tokens for design and
build tools. A browser still needs the CSS. The JSON does not include every
token that a single component sets for itself.

[Tokens outside CSS](/tokens#tokens-outside-css) explains the document
shape and safe uses.

## Physical files

The published `dist/` directory contains 18 generated files:

| Directory | Files |
| --- | --- |
| `dist/` builds, print rules included | `cirth.css`, `cirth.classless.css`, `cirth.scoped.css`, `cirth.classless.scoped.css`, plus each `.min.css` counterpart |
| `dist/` editorial layer | `cirth.editorial.css`, plus its `.min.css` counterpart |
| `dist/presets/` | `material.css`, `metro.css`, plus each `.min.css` counterpart |
| `dist/tokens/` | `light.tokens.json`, `dark.tokens.json` |

The npm tarball also contains `package.json`, `README.md`,
`LICENSE.md` and `NOTICE.md`. Source SCSS remains in the repository and
is not part of the published package.

<div class="docs-build-comparison">
<div>
<figure><figcaption><strong>Default</strong><code>cirth.min.css</code></figcaption><iframe tabindex="-1" title="Default Cirth build example" src="/lab/default/?theme=light"></iframe></figure>
<figure><figcaption><strong>Classless</strong><code>cirth.classless.min.css</code></figcaption><iframe tabindex="-1" title="Classless Cirth build example" src="/lab/classless/?theme=light"></iframe></figure>
<figure><figcaption><strong>Scoped</strong><code>cirth.scoped.min.css</code></figcaption><iframe tabindex="-1" title="Scoped Cirth build example" src="/lab/scoped/?theme=dark"></iframe></figure>
<figure><figcaption><strong>Scoped + classless</strong><code>cirth.classless.scoped.min.css</code></figcaption><iframe tabindex="-1" title="Scoped classless Cirth build example" src="/lab/scoped-classless/?theme=dark"></iframe></figure>
</div>
<footer>The same sign-in form under each build. Every frame is isolated from this site and loads a stylesheet compiled from <code>src/</code> with the switches of the real entry point.</footer>
</div>

The expanded CSS files are useful for reading and debugging. The named
package exports resolve to the minified CSS, which is the file to load.

## Choose a build

Use this sequence:

1. Start with the default build.
2. Choose classless if your project does not allow or need Cirth's optional
   classes.
3. Choose scoped if Cirth must style only part of the document.
4. Use classless scoped only when both conditions apply.
5. If a preset's design suits the project, load one preset after the build.

Every build already includes its print rules.

Do not load two screen builds together. Their rules overlap because they
come from the same source, and loading two gives no useful result.

## CDN files

The same physical CSS files can be loaded from a CDN or hosted on your own
origin. Use the version-pinned links and integrity values on
[Delivery and deployment](/delivery#cdn-files), not a guessed path.

## Verification

The repository checks that every export resolves from a packed tarball,
that imports work in a consumer project, and that each build styles only
what it should. These checks cover the package, not your bundler
configuration: run the production check in the guide for your stack.

## Related pages

- [Installation](/installation/) for the shortest working setup.
- [Compatibility](/compatibility) for browsers and CSS transforms.
- [Customization](/customization) for overriding the visual system.
- [Delivery and deployment](/delivery) for CDN and self-hosting choices.
