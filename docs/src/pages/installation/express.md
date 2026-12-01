---
layout: docs.njk
framework: express
description: Use Cirth with Express. Serve the package's dist folder with express.static and link it from your pages.
---
{% from "install.njk" import packageManagers %}
{% from "guide.njk" import checkIt, nextSteps %}

Express maps a directory to public URLs with `express.static`. Cirth's
package is finished CSS, so the server can expose it directly from
`node_modules`. Put its `<link>` in the shared layout or template head so
every rendered page loads it.

## 1. Install

{{ packageManagers("express", "@cirthcss/cirth express") }}

## 2. Serve it

Resolve the package's folder rather than writing the path out, so a
workspace or a different install layout still finds it:

```js
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const app = express();
const cirth = path.dirname(fileURLToPath(import.meta.resolve("@cirthcss/cirth")));

app.use("/css", express.static(cirth));
```

`import.meta.resolve` returns the package's main file, `dist/cirth.min.css`,
so its folder holds every build. To let browsers keep the file for a year,
pass `{ maxAge: "1y", immutable: true }` to `express.static`, but only when
the URL changes with each Cirth version: otherwise browsers keep the old
file after an upgrade.

## 3. Link it

From whatever renders your pages, a template engine or a string:

```html
<link rel="stylesheet" href="/css/cirth.min.css">
```

## 4. Check it

{{ checkIt() }}

{{ nextSteps() }}
