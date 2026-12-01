# Prove dell'audit del 18 novembre 2026

Risultati nuovi dell'[audit successivo](../../interaction-and-motion-follow-up-audit.md).
Le immagini sono catture diagnostiche, non baseline di regressione.

`metadata.json` identifica stato, artefatti e comandi. `source-manifest.json`
conserva gli SHA-256 dei file della copia isolata prima delle prove. Il
working tree contiene modifiche non committate: HEAD da solo non identifica
l'artefatto esaminato.

## Riproduzione

Occorrono le dipendenze del progetto e i browser Playwright. Preparare una
copia dello stato identificato dal manifest, poi eseguire lì:

```sh
npm run lint && npm run build && npm run check:dist
npm run docs:build
node scripts/check-size-report.js
npx playwright test --config=playwright.behavior.config.js tests/hidden-state.spec.js tests/switch-state.spec.js tests/segmented.spec.js tests/button-link.spec.js tests/card-link.spec.js --workers=2 --retries=0
```

I tre probe accettano il percorso assoluto della copia e quello della
directory di output. Eseguirli dalla root del progetto, dove risolve
`@playwright/test`. Esempio, sostituendo i due percorsi:

```sh
node docs/audits/2026-11-18-follow-up/probe.cjs /percorso/copia /tmp/cirth-audit-output
node docs/audits/2026-11-18-follow-up/edge-and-docs.cjs /percorso/copia /tmp/cirth-audit-output
node docs/audits/2026-11-18-follow-up/embed-proof.cjs /percorso/copia /tmp/cirth-audit-output
```

- `probe.cjs`: stati ARIA del segmented, contrasto di un'opzione non
  selezionata nei quattro preset e due schemi, direzione CSS dello switch,
  catture normali e forced colors.
- `edge-and-docs.cjs`: matrice preliminare di embed vuoti nei quattro build;
  server docs dedicato su porta effimera, altezze delle card e dei controlli.
  Non usa il dev server dell'utente.
- `embed-proof.cjs`: confronto prima/dopo Cirth per embed con SVG valido.
  Questo è il probe decisivo per F2; quello su embed vuoti non è sufficiente.
- `behavior.log`: risultato della suite mirata, 265 passati e 3 saltati.

Motori usati: Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 su macOS.
Le prove non coprono il browser floor, Windows reale o CI Ubuntu.
