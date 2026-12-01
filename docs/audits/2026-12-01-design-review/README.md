# Prove della revisione del 1° dicembre 2026

Per [la revisione](../../app-direction-design-review.md). Build misurata:
`dist/cirth.min.css` `f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38`,
Chromium headless shell della cache di Playwright (build 1234), DPR 2.

- `current/recipe-*-{light,dark}.png`: ricette a 1280px (data-table,
  sidebar, sign-in, pricing, profile).
- `current/tool-{light,dark}.png`: una schermata da tool interno composta
  solo con i frammenti delle demo delle docs (navigazione, notice, bottoni,
  tabella in card, form in card, card con badge).
- `current/motion-{dialog,dropdown,popover}-*ms.png` e `*-strip.png`:
  aperture a 0, 50, 100, 150 e 200ms, ottenute mettendo in pausa e
  spostando ogni animazione in corso; `current/motion.json` elenca le
  proprietà animate e le durate.

Rigenerazione, da una copia del working tree con `dist/` e `docs/dist/`
costruiti:

```sh
CHROMIUM=<percorso di chrome-headless-shell> node tools/capture-current.cjs <copia> current
```

Senza `CHROMIUM` usa il Chromium della versione di Playwright installata.
