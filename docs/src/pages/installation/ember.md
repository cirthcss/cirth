---
layout: docs.njk
framework: ember
description: Use Cirth in an Ember app built with Vite and Embroider. Import it from app/app.js; Embroider builds CSS for the browsers in config/targets.js.
---
{% from "install.njk" import packageManagers %}
{% from "guide.njk" import checkIt, nextSteps %}

`app/app.js` is the browser entry module for an Ember application. A CSS
import there is loaded once for the whole document. Ember builds it with
Vite through Embroider, using the browsers in `config/targets.js`; the
default current targets preserve Cirth's colours.

## 1. Install

{{ packageManagers("ember") }}

## 2. Import it

Near the top of `app/app.js`:

```js
import "@cirthcss/cirth";
import Application from "@ember/application";
```

Your own unlayered stylesheets override Cirth's wherever they load,
because Cirth's rules are in a cascade layer ([Existing CSS](/guides/existing-css#cascade-layers)).

## 3. Keep the targets current

`config/targets.js` decides what Vite compiles for. The default, the last
version of each browser, keeps `light-dark()`. If you widen it to browsers
older than Cirth's floor (Chrome and Edge 123, Firefox 130, Safari 18.2),
the build rewrites those colours and a `data-theme` subtree stops changing.
[Compatibility](/compatibility) explains this limit for CSS pipelines.

```js
const browsers = [
  "last 1 Chrome versions",
  "last 1 Firefox versions",
  "last 1 Safari versions",
];

module.exports = { browsers };
```

## 4. Check it

{{ checkIt(true, "check config/targets.js above") }}

Templates render ordinary elements: `<article>`, `<label>`, `<button>` need
no classes.

{{ nextSteps("in app/styles/app.css") }}
