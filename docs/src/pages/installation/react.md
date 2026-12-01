---
layout: docs.njk
framework: react
description: Use Cirth in a React app built with Vite. Import it where the app mounts and set build.cssTarget so Vite keeps its light-dark() colours.
---
{% from "install.njk" import packageManagers %}
{% from "guide.njk" import whyTarget, checkIt, nextSteps %}

A React app built with Vite imports CSS from JavaScript; React's
documentation lists Vite as one way to build a React app from scratch.
Cirth is one import where the app mounts. For [Next.js](/installation/nextjs),
[React Router](/installation/react-router) and the other React frameworks,
see their own guides.

## 1. Install

{{ packageManagers("react") }}

## 2. Import it

At the top of `src/main.jsx`, before the starter's `index.css`, or in its place:

```jsx
import "@cirthcss/cirth";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

JSX writes `className` for `class`; nothing else changes. To change the
accent, set `--cirth-primary` on `:root` in your own stylesheet
([Customization](/customization)). A value set inline on another element
does not change the colours Cirth derives from it, such as a button's fill,
unless the element also has `data-theme="light"` or `"dark"`, which also
fixes that subtree's colour scheme ([Themes](/themes#light-and-dark)).

## 3. Set the CSS target

{{ whyTarget("Vite") }}

Add `build.cssTarget` in `vite.config.js`, beside the plugins already there:

```js
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    cssTarget: ["chrome123", "edge123", "firefox130", "safari18.2"],
  },
  // the starter's plugins stay as they are
});
```

## 4. Check it

{{ checkIt(true) }}

{{ nextSteps("in a stylesheet imported after Cirth") }}
