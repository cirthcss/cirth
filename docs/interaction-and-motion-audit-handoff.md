# Interazioni, card e motion: punti chiusi e aperti

Nota di lavoro per un audit indipendente, 18 novembre 2026, committata il 1°
dicembre insieme al lavoro che descrive. Non è policy: le regole stanno in
`AGENTS.md`, `docs/AGENTS.md` e `specs/README.md`, i contratti nelle spec.
`HANDOFF.md` alla radice è del 13-14 novembre e descrive un altro lavoro.
Lo stato sotto è quello del 18 novembre.

## Stato

- Branch `docs/recipes-page`, modifiche **non committate** sopra
  `eb8ce232c`. Nessun commit, push, pubblicazione o aggiornamento delle
  baseline visuali.
- Richiesta originale: `docs/interaction-and-motion-implementation-prompt.md`.
  Audit di partenza e stato dell'implementazione:
  `docs/interaction-and-motion-review.md` (sezione "Stato
  dell'implementazione").
- Spec implementate, in stato "Branch implementation":
  `specs/native-hidden-state.md`, `specs/interactive-card-links.md`,
  `specs/button-like-links.md`, `specs/choice-presentation-and-motion.md`.
  Ogni spec ha un registro delle prove con righe `Verified`, `Reported` e
  `Invalid` (le `Invalid` sono conservate di proposito).
- Examples resta nell'header con la pagina Coming soon; le sue 11 ancore
  con `role="button"` sono invariate per scelta del maintainer.

### Artefatti misurati

| File | SHA-256 |
| --- | --- |
| `dist/cirth.min.css` | `f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38` |
| `dist/cirth.scoped.min.css` | `619ade197d7c67b1251b3e3be3cf5b96062d3622daa0297a95f823542081416d` |
| `dist/cirth.classless.min.css` | `4ca798d3a5aa37fd1d46e29a19d95ca11155eb09a74b9a4d4650237607ce13e7` |
| `dist/cirth.classless.scoped.min.css` | `c6ac2a3ad9b2f40a2daace991f2f44d17b899f860552e47d2372347ae59eb04f` |
| `docs/dist/styles/generated/cirth-docs.css` | `5e79202cb5108139f2d6fd2cc6c0d479382a45f784ebdec72c94aa030464f130` |

Baseline di confronto: working tree sopra `b75dec5cc`, pacchetto 0.17.0,
`dist/cirth.min.css` `6bf30e50…6689`. Motori: Playwright 1.61.1 con
Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5; Node 24.18.0; macOS.

### Dove guardare

- Libreria: `src/_config.scss` (selettori condivisi `$button-like-selector`,
  `$link-exclusions`, `$not-card-link`), `src/utilities/_accessibility.scss`,
  `src/content/_button.scss`, `_link.scss`, `_flow.scss`, `_misc.scss`,
  `src/components/_card.scss`, `_nav.scss`, `_group.scss`, `_modal.scss`,
  `_notice.scss`, `_popover.scss`, `src/layout/_actions.scss`,
  `src/forms/_checkbox-radio-switch.scss`, `src/forms/_segmented.scss`,
  `src/theme/_styles.scss`, `_dark.scss`, `src/utilities/_print.scss`.
- Script: `scripts/check-dist.js`, `scripts/check-css-size.js`,
  `scripts/lib/css-size-report.js`, `scripts/check-size-report.js`,
  `scripts/build.js`, `scripts/lib/component-exclusion.js`,
  `scripts/lib/compressed-size.js`, `package.json`, `.github/workflows/ci.yml`,
  `.github/workflows/npm-publish.yml`.
- Test nuovi: `tests/hidden-state.spec.js`, `tests/button-link.spec.js`,
  `tests/card-link.spec.js`, `tests/switch-state.spec.js`. Modificati:
  `tests/segmented.spec.js`, `tests/choice-marks.spec.js`,
  `tests/docs-explorer.spec.js`, `tests/docs-stack.spec.js`,
  `tests/docs-navigation.spec.js`, `tests/accessibility-resilience.spec.js`,
  `playwright.behavior.config.js`.
- Docs: `docs/eleventy.config.js`, `docs/public/explorer.js`,
  `docs/src/styles/style.css`, `docs/src/_includes/` (`docs.njk`,
  `home.njk`, `site-header.njk`), `docs/src/pages/docs/index.md`, le pagine
  Card, Button, Link, Checkbox radio and switch, Breaks and hidden content,
  Screen-reader only, Accessibility, Depth and motion, Toolbar, Upgrading,
  About, Contributions, Markup comparison, Brand, 404, le 53 guide in
  `docs/src/pages/installation/`, le demo `card-link.html` e
  `button-links.html` (nuove), `recipe-pricing.html`,
  `recipe-card-vertical.html`.
- File nuovi non tracciati da aggiungere a un eventuale commit: i quattro
  test nuovi, le due demo nuove, `scripts/check-size-report.js`,
  `scripts/lib/css-size-report.js`. Gli altri non tracciati
  (`docs/audits/`, i file `docs/*-prompt.md`, questa nota) non fanno parte
  del lavoro.

## Punti chiusi

Per ognuno: cosa fa ora la libreria o il sito, e dove sta la prova.

### T1. `check:size` è un report

Riporta byte minificati, gzip -9 e Brotli q11 per bundle; esce con 1 solo
se non può misurare (dist mancante, file illeggibile, compressione fallita),
mai per una dimensione. Self-test di 6 casi in `check:tooling`. Passo
"Report size" nella build, step CI rinominato "Report CSS sizes".

### I1. Stato `hidden` (spec native-hidden-state)

- Una regola `[hidden]:not([hidden="until-found" i], embed) { display: none }`
  a (0,2,0), alla fine delle utility, e la copia di
  `[hidden="until-found" i]:not(embed) { content-visibility: hidden }`.
- Tolta l'eccezione `[aria-hidden="false"][hidden]`; nessuna `.force-hidden`,
  nessun `!important`.
- `check:dist` verifica su `.css` e `.min.css` dei quattro build che la
  regola vinca su ogni `display` di elemento e che nessuna
  `content-visibility` annulli until-found.
- Prove: `tests/hidden-state.spec.js` (38 casi, Tab, ripristino,
  `beforematch`, confini). Migrazione in Upgrading.

### I2 e I3. Switch

- Il pomello si sposta con `translate` come stato; la transizione esiste solo
  sotto `prefers-reduced-motion: no-preference`, quindi con `reduce` nessun
  fotogramma intermedio, `::before` compreso. Durata `--cirth-transition`
  (200ms; prima 100ms).
- `place-items: normal` corregge un difetto trovato: in Chromium il pomello
  spento stava a 13px invece di 3px.
- Forced colors con colori di sistema (Canvas, CanvasText, Highlight,
  HighlightText, GrayText), senza `forced-color-adjust: none`.
- Prove: `tests/switch-state.spec.js` (posizione dipinta, reduce, RTL,
  forced in Chromium e Firefox).

### I4. Card-link (spec interactive-card-links)

- `a.card[href]` (`a:where(.card[href])`, (0,0,1)) è una card a blocco con
  l'ink della card, senza sottolineatura né visited; esclusa da tutte le
  regole dei link di contesto.
- Hover sul bordo; pressione: velo tonale immediato e 1px di `translate`
  solo con `no-preference`.
- Forced colors: bordo `LinkText` a riposo e sotto il puntatore (prima
  Firefox lo rendeva nero all'hover); il motore elimina il velo alla
  pressione.
- Prove: `tests/card-link.spec.js`; docs Card, sezione "A card that is one
  link".

### I5. Link con `.button` (spec button-like-links)

- `a.button[href]` nei build con classi ha l'aspetto del bottone nativo, con
  lo stesso peso di `[role="button"]` in ogni regola (`$button-like-selector`).
- Resta un link: Enter naviga, nessuno stato disabled; un `fieldset`
  disabilitato non disabilita i link.
- 12 ancore di navigazione migrate fuori da Examples.
- Prove: `tests/button-link.spec.js` (21 contesti × 18 proprietà, chiaro e
  scuro); confronto dei pesi di ogni selettore con il ruolo, quattro build:
  l'unico cambio rispetto alla baseline è la regola dei link in `.actions`,
  (0,2,2) → (0,1,1), voluto.

### I6. `.segmented` (spec choice-presentation-and-motion)

- Le label disegnano una pista incassata; la scelta è una superficie
  rialzata con il bordo dei controlli, con la geometria del controllo
  Preview/Code originale delle docs: bordo a un `--cirth-border-width` dalla
  pista, raggio pari a quello della pista meno un bordo, etichette in peso
  medium (ripristinata su richiesta del maintainer il 17 novembre).
- Radio trasparenti sopra l'opzione, mai `display: none`; legend sopra la
  pista; 44px minimi.
- Riga o colonna, mai a capo: riga da 6rem per opzione resa fino a tre e
  6,5rem da quattro (oltre otto contano otto). Le opzioni `hidden` non
  contano, anche se cambiano dopo il primo render.
- Nei gruppi che possono diventare colonna, una parola che non entra si
  spezza dentro l'opzione (`overflow-wrap: anywhere` sotto
  `@container cirth-segmented (width >= 0)`); con `container-type: normal`
  resta `break-word`.
- In `.actions` (non nelle celle di tabella) e `.toolbar` le opzioni
  riempiono il gruppo (`justify-content: stretch`).
- Uscita asimmetrica: la nuova scelta compare subito, la vecchia perde il
  bordo subito e sfuma.
- Docs: Preview/Code e la larghezza delle ricette usano la primitiva, con
  sole misure del sito (pista di 38px, testo small).
- Prove: `tests/segmented.spec.js` (fascia delle soglie con parole intere,
  -1px colonna, opzioni nascoste statiche e dinamiche con angoli e
  sovrapposizione, `td.actions`, legend nascosta in riga, WCAG 1.4.12,
  cella di tabella con override); la stessa spec con DejaVu Sans come font
  dell'interfaccia: 108 su 108.

### I7. Motion

- `check:dist` verifica che ogni durata con nome (anche delay e alias) stia
  solo dentro `(prefers-reduced-motion: no-preference)` esatto.
- Docs: nessuna animazione al primo render (tema scuro salvato compreso,
  marcatore dell'indice compreso), icone sole/luna con dissolvenza solo in
  `no-preference`, cambio di schema senza palette che resta indietro.
- La pillola condivisa che scorre è stata prototipata e scartata: non regge
  al floor senza JS.

### D1. Overview `/docs/`

Pagina larga solo lì, sei `a.card` in `.grid` con altezze uguali da due
colonne e "Learn more" in fondo dentro l'unico link. Prove:
`tests/docs-navigation.spec.js`; zoom 200% e 400% nei tre motori senza
scorrimento laterale.

### D2. Copertura editoriale

Registro file per file in `docs/documentation-review.md` (sezione
"Copertura completata il 15-16 novembre"): lotti G1 e G2 (53 guide), U1
(Upgrading, Contributions, Markup comparison, 404), E1 (pagine scritte in
questo lavoro), L3, L4, L5 (riletture dopo ogni cambio di comportamento).

### Rilievi dei revisori chiusi

Revisori del repository (`agents/`), sempre in sola lettura:
`cirth-css-reviewer` P0, L1-L5; `cirth-a11y-reviewer` P0, L1, L2;
`cirth-ux-reviewer` P0, L1-L5; `cirth-editorial-reviewer` G1, G2, U1, E1,
L3-L5. Tra i rilievi chiusi più rilevanti:

- mappa dei selettori con il ruolo incompleta (apici singoli in `_flow.scss`
  e `_modal.scss`);
- selettore della sovrapposizione del segmented che si rompeva con un
  input o una label nascosti in mezzo;
- soglie sotto le etichette comuni: prima 4,5/5,5rem (sbordavano), poi
  5,5/6rem (reggevano solo con il font di macOS, non con DejaVu Sans);
- `break-word` che non abbassa il min-content di una traccia `auto`: con
  la spaziatura WCAG 1.4.12 la pista copriva il bottone accanto;
- `anywhere` su tutti i gruppi: con l'override, in una cella di tabella le
  parole si spezzavano lettera per lettera;
- spazio vuoto di 138px dopo un segmented in `.actions`;
- riempimento applicato anche a `td.actions`;
- hover della card-link in forced colors;
- una riga del registro che dichiarava un gap "in 24 casi" quando era
  misurabile solo in 16;
- frasi delle docs più forti delle prove (telefono, celle di tabella,
  parole spezzate).

## Verifiche sul build definitivo

| Verifica | Esito |
| --- | --- |
| Suite di comportamento completa, `--workers=6 --retries=2` | 4063 passati, 33 saltati, 0 falliti, 0 flaky, 15,4 minuti |
| `lint`, `check:dist`, `check:size`, `check:prefix`, `check:exclusion`, `check:tokens`, `check:package`, `check:consumer`, `check:tooling` | Verdi |
| `docs:build` con controllo dei link | 256 pagine, nessun link rotto |
| `check:a11y` | Nessuna violazione nuova su 144 pagine × 4 temi × 3 modalità |
| Mutazioni (senza `anywhere`, senza stretch, angoli della colonna, opzioni nascoste contate, `anywhere` ovunque, stretch in `td.actions`) | Tutte rilevate |
| Anteprime Recipes | Rigenerate: immagini identiche, aggiornato l'hash in `previews.json` |
| Dimensioni rispetto alla baseline | `cirth.min.css` +10.981 B minificato, +753 B gzip, +483 B Brotli; classless +87 B gzip |

Una corsa precedente della suite completa, con il Mac sovraccarico (load
average circa 40), ha dato 43 flaky: tutti timeout al primo tentativo,
nessuna asserzione. La corsa in tabella è su un sistema scarico.

## Punti aperti

### Non verificati

1. **CI su Ubuntu.** Niente è stato pushato. I test delle soglie del
   segmented dipendono dal font: DejaVu Sans è stato simulato su macOS
   (nel registro: "Verified (DejaVu Sans on macOS, not on Linux)"); la CI
   reale resta `Reported`.
2. **Regressione visiva.** `check:visual` non è stato eseguito e le
   baseline non sono aggiornate, per istruzione. Differenze attese:
   segmented (ogni pagina con la demo, explorer delle docs), switch,
   card-link, link con `.button`, overview `/docs/`, header e toggle del
   tema.
3. **Prove manuali:** lettori di schermo (nomi delle card-link e dei
   link-bottone, gruppo segmented); temi a contrasto di Windows (switch,
   segmented, card-link); larghezze con Segoe UI rispetto alle soglie;
   zoom reale al 400%; touch; find-in-page su `until-found` in ogni motore;
   motori del floor (Chromium 123, Firefox 130, Safari 18.2) per `:has()`,
   `:nth-child(n of S)`, query di container con sintassi a intervallo,
   `:dir()`; reduced motion dalle impostazioni di sistema in Safari e iOS;
   anteprima di stampa reale.
4. **WebKit e forced colors:** l'emulazione non ridipinge i colori di
   sistema; i test forced colors sono saltati in WebKit.

### Non ancora rivisti

1. Il revisore a11y si è fermato a L2. Dopo sono cambiati: soglie
   (6/6,5rem), `anywhere` nei gruppi contenuti, riempimento in `.actions` e
   `.toolbar`, consiglio della legenda nascosta visivamente in una riga,
   bordo `LinkText` all'hover della card-link, geometria della scelta.
2. Il ripristino della geometria originale del 17 novembre (inset di un
   bordo, raggio della pista meno un bordo, etichette medium, pista delle
   docs di 38px) non è passato da nessun revisore. Da controllare: che
   anello di focus e bordo della scelta restino due forme distinte anche in
   forced colors ora che sono a 1px; il contrasto del testo non scelto in
   peso medium; l'altezza di Copy accanto alla pista di 38px.

### Limiti registrati

Documentati nelle docs o nel registro delle spec; un audit può contestarli.

- Legenda visibile di un segmented in `.actions` o `.toolbar`: il bottone
  sta 16px sopra il centro della pista. Le docs consigliano una legenda
  `sr-only` quando la riga nomina già la scelta.
- Nelle righe flex scritte dall'autore (non `.actions` né `.toolbar`) resta
  spazio vuoto dopo le opzioni.
- Vicino alla soglia una parola oltre circa otto lettere può spezzarsi in
  un font largo (contesti: 531px necessari in DejaVu Sans contro 520px,
  526px in Verdana); con la spaziatura 1.4.12, in `.actions` le parole si
  spezzano a ogni larghezza.
- Con `container-type: normal` le parole restano intere ma la riga sborda
  in un contenitore stretto (61px in una riga di 200px); in una cella la
  tabella si allarga.
- `hidden="until-found"` su un'opzione del segmented non è supportato
  (conserva il box); le docs dicono di usare `hidden`.
- Su telefono gruppo e comando successivo occupano due righe; tre opzioni a
  320px restano una riga esattamente alla soglia (288px su 288px).
- Switch: `:dir()` segue l'attributo `dir`, non `direction` impostata solo
  da CSS.
- Link con `.button`: nessuno stato disabled; `aria-disabled="true"` toglie
  solo il movimento alla pressione.

### Alternative non adottate

Motivate nelle Decisions delle spec; riapribili.

- `align-items: last baseline` su `.actions` per la legenda visibile:
  cambierebbe ogni riga di azioni.
- `hyphens: auto` sulle etichette del segmented.
- Un gruppo in `.actions` largo quanto le sue opzioni: non diventerebbe mai
  colonna.
- `width: fit-content` generale sul segmented: cambia l'aspetto nel flusso
  a blocco, servirebbero spec e baseline.
- Soglie relative al font (rem più `ch`): non valutate.
- Velo della pressione della card come `background-image` (non
  `background-color`): mantenuto, motivazione confermata dalla UX.

### Documentazione

- Guida Helidon: il link "Helidon SE Quickstart" punta a `docs/v4` per una
  guida su Helidon 27 (nessuna quickstart v27 trovata).
- Da verificare in esecuzione: `spring.web.resources.cache.period`
  (Spring Boot), `title-tag` su WordPress 7.1, la frase di react.dev su Vite.
- Aperti da prima di questo lavoro, nella libreria: commento superato in
  `src/theme/_contrast.scss` ("focus rings turn opaque"); "slot" per
  `--cirth-card-border-radius` in `src/presets/plain.scss`.

### Ambiente

- Il dev server delle docs del maintainer (`npm run dev`, porta 8080) carica
  `docs/eleventy.config.js` solo all'avvio: se è stato avviato prima del 16
  novembre serve ancora il vecchio markup di Preview/Code
  (`docs-explorer-switch`, senza stili). Va riavviato prima di guardare il
  sito; `npm run docs:build` produce il markup corretto.
- Albero di lavoro condiviso con altre sessioni: le suite lunghe vanno
  eseguite in una copia isolata (`rsync` escludendo `node_modules`, `.git`,
  `dist`, `docs/dist`), con `--workers=6`, controllando `uptime`.
- Le catture e gli strumenti di misura usati (fotogrammi delle transizioni,
  fessure tra le opzioni, banda delle soglie, larghezze per font, spaziatura
  1.4.12, righe di azioni e toolbar, legenda in riga, `hidden` dinamico,
  card in forced colors, pesi dei selettori, zoom dell'overview, albero di
  accessibilità via CDP) erano in una cartella temporanea della sessione e
  non sono nel repository: le righe del registro li descrivono, ma vanno
  rifatti per essere riprodotti.
- Nessuna voce in `CHANGELOG.md` né in `.github/releases/`: le migrazioni
  per chi aggiorna stanno nella sezione della prossima versione di
  `docs/src/pages/upgrading.md`.

## Come riprodurre

```sh
npm run lint && npm run build && npm run check:dist
npm run check:size && npm run check:prefix && npm run check:exclusion
npm run check:tokens && npm run check:package && npm run check:consumer
npm run check:tooling
npm run docs:build && npm run check:a11y
npx playwright test --config=playwright.behavior.config.js --workers=6 --retries=2
```

Per simulare il font della CI: aggiungere a una copia di `dist/cirth.css`
un `@font-face` di DejaVu Sans (pacchetto npm `dejavu-fonts-ttf`, come data
URL) e `:root { --cirth-font-family: "DejaVu Sans" }`, poi eseguire
`tests/segmented.spec.js`.

## Domande suggerite per l'audit

1. Ogni contratto delle quattro spec corrisponde al sorgente e ai test, e
   ogni riga `Verified` del registro è coperta dalla prova che cita?
2. I pesi e l'ordine della cascata reggono: la regola `hidden` a (0,2,0)
   contro ogni `display`, i selettori con ruolo e classe, la regola di
   riempimento `:is(.actions:not(td, th), .toolbar) > fieldset.segmented`.
3. Le nuove API e i nuovi default rispettano la direzione di prodotto di
   `AGENTS.md` (`.button` sui link, riempimento contestuale, `anywhere`
   solo nei gruppi contenuti, override `container-type: normal`)?
4. Il segmented regge nelle composizioni reali: form, card, dialog,
   tabelle, RTL, i quattro preset, entrambi gli schemi?
5. Accessibilità di tutto ciò che è cambiato dopo la revisione a11y L2.
6. Le migrazioni di Upgrading sono complete e corrette per chi parte da
   0.17.0?
