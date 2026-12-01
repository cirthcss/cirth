---
layout: docs.njk
framework: react-router
description: Use Cirth in a React Router app in framework mode. Replace Tailwind in app/app.css and set Vite's CSS target so the build keeps its light-dark() colours.
---
{% from "install.njk" import packageManagers %}
{% from "guide.njk" import whyTarget, checkIt, nextSteps %}

Framework mode is the React Router mode that adds a Vite plugin, server
rendering and route modules. A new app in this mode imports `app/app.css`
from `app/root.tsx`, and that file imports Tailwind. Cirth takes Tailwind's
place there, and Vite needs one setting, `build.cssTarget`.

## 1. Install

{{ packageManagers("react-router") }}

Remove Tailwind: its base styles reset the same elements that Cirth styles.
With npm (use your package manager's remove command otherwise):

```sh
npm uninstall tailwindcss @tailwindcss/vite
```

## 2. Import it

Replace the contents of `app/app.css`:

```css
@import "@cirthcss/cirth";
```

`app/root.tsx` already imports that file. A route that needs a stylesheet of
its own can return it from `links`.

## 3. Configure Vite

Remove the `tailwindcss()` plugin from `vite.config.ts`, and keep any other
plugin the starter lists there. {{ whyTarget("Vite") }}

```ts
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    cssTarget: ["chrome123", "edge123", "firefox130", "safari18.2"],
  },
  plugins: [reactRouter()],
});
```

## 4. Check it

{{ checkIt(true) }}

{{ nextSteps("after the @import in app/app.css") }}
