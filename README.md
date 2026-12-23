<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/cirthcss/cirth/master/docs/public/wordmark_dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/cirthcss/cirth/master/docs/public/wordmark.svg">
    <img alt="Cirth" src="https://raw.githubusercontent.com/cirthcss/cirth/master/docs/public/wordmark.svg" width="276" height="96">
  </picture>
</h1>

<p align="center"><strong>CSS for the HTML you already write.</strong></p>

<p align="center">
  Cirth styles semantic HTML into clean web application interfaces: internal
  tools, admin panels, MVPs and screens built from native forms, tables,
  dialogs and navigation. Load one stylesheet, customize it with CSS
  variables, and ship without a JavaScript runtime or a required build step.
</p>

<p align="center">
  <a href="https://cirthcss.github.io/cirth/installation/">Documentation</a>
  · <a href="https://cirthcss.github.io/cirth/examples/">Examples</a>
  · <a href="https://www.npmjs.com/package/@cirthcss/cirth">npm</a>
</p>

## Get started

Add the stylesheet from a CDN:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@cirthcss/cirth@0.17.0/dist/cirth.min.css"
  integrity="sha384-nOepR3J7MR5xFmRtPzlbl5vNrfR0CoY/J3mmieajPP1SOI0GHzrZsEpGymO0avwr"
  crossorigin="anonymous">
```

Or install the compiled CSS from npm:

```sh
npm install @cirthcss/cirth
```

```js
import "@cirthcss/cirth";
```

Then write ordinary HTML. Only the layout wrapper needs a class:

```html
<main class="container">
  <h1>Account settings</h1>
  <form>
    <label>
      Email
      <input type="email" name="email" autocomplete="email">
    </label>
    <button type="submit">Save</button>
  </form>
</main>
```

## What you get

- **Application-density defaults:** 14px interface text, 36px controls (44px
  wherever a coarse pointer exists), dense tables, visible surface depth
  and motion for native forms, tables, dialogs, disclosures and navigation.
- **Small core API, optional reading layer:** a few composition primitives
  and application patterns (badges, notices, skeletons, avatars,
  pagination), plus an opt-in [editorial layer](docs/src/pages/editorial.md)
  (`@cirthcss/cirth/editorial`) for long-form reading pages.
- **A theme you can change at runtime:** light and dark schemes, CSS custom
  properties derived from a few inputs (`--cirth-primary`, `--cirth-canvas`,
  `--cirth-base-size`, `--cirth-spacing`, `--cirth-component-spacing`), two
  presets (`material` and `metro`), and no Sass step for consumers.
- **No shipped JavaScript:** interactive patterns build on native elements
  such as `<details>`, `<dialog>`, `popover` and `<select>`.
- **A tested baseline:** accessibility and behavior checks run in CI across
  Chromium, Firefox and WebKit, beside a report of each bundle's compressed
  size. Your application still needs its own accessibility testing.

See [About Cirth](docs/src/pages/about.md) for the scope and trade-offs.

## Choose a build

The default build is the right starting point for most web applications.
Classless and scoped variants are available when you need a stricter
selector boundary, and `@cirthcss/cirth/editorial` adds reading typography
and measure to any build.
[Package and builds](docs/src/pages/package.md) is the authoritative list of
entry points, generated files, presets and token JSON.

Use the [installation quickstart](docs/src/pages/installation/index.md) for
the basic setup. Then choose one of the 53 verified
[framework guides](docs/src/pages/framework-guides.md) if a build tool or
application framework owns your global stylesheet.

To keep Cirth's content, form, and component declarations off a third-party
widget, mark its root with `.no-cirth`:

```html
<div class="no-cirth"><!-- third-party widget --></div>
```

This is a component opt-out, not complete isolation: reset, theme, inherited,
layout, accessibility, motion, and print rules still apply. See
[Using Cirth with existing CSS](docs/src/pages/guides/existing-css.md#excluding-a-third-party-component)
for the boundary's `:has()` and sibling-selector limits.

## Customize

Cirth is CSS-first. Override custom properties in your own stylesheet. Every
stylesheet Cirth ships keeps its rules in one cascade layer, `cirth`, so CSS
you write outside a layer wins without matching Cirth's selectors, wherever
it loads.

```css
:root {
  --cirth-primary: light-dark(#2563eb, #93c5fd);
  --cirth-border-radius: 0.375rem;
}
```

The accent's links, controls, hover states, and focus rings derive from
`--cirth-primary`. For a scoped build, put overrides on `.cirth` instead of
`:root`. See [Customization](docs/src/pages/customization.md) for the token
system and contrast guidance.

## Browser support

Cirth targets modern browser engines and does not support Internet Explorer.
[Compatibility](docs/src/pages/compatibility.md) owns the exact browser
floor, required CSS features and build-pipeline limits.

## Documentation and contributing

Browse the [documentation](https://cirthcss.github.io/cirth/),
[live examples](https://cirthcss.github.io/cirth/examples/), and
[changelog](CHANGELOG.md). To work on Cirth, start with the
[contribution guide](.github/CONTRIBUTING.md).

Cirth is licensed under [Apache 2.0](LICENSE.md). See [NOTICE.md](NOTICE.md)
for attribution to Pico CSS, from which Cirth was forked.
