# Obiettivo visivo: schermata di riferimento e varianti

4 dicembre 2026. L'obiettivo visivo della spec quadro
[application-first direction](../../../specs/application-first-direction.md).
Una schermata da tool interno, scritta come la scriverebbe un backend
developer, in tre varianti costruite sulle stesse regole di composizione,
più la libreria di oggi come confronto.

**Scelta del maintainer, 4 dicembre: variante C, layered.** È il criterio
di accettazione delle spec
([spec quadro](../../../specs/application-first-direction.md), sezione
Target). Di A e B restano i fogli e la descrizione: le catture sono state
tolte il 5 dicembre e si rigenerano con `node tools/capture.cjs <copia> all bevel flat`.

Niente di questa cartella è Cirth. Il CSS provvisorio non è un contratto
finché una spec non lo adotta.

## Cosa contiene

| Percorso | Cosa è |
| --- | --- |
| `screen.html` | La schermata: shell con barra laterale, barra superiore con breadcrumb e area di lavoro; toolbar con un form GET di filtri (ricerca, ambiente, segmented, Filter) e un menu di azioni di massa (bottoni che inviano il form delle righe selezionate); tabella densa in card con selezione, badge e paginazione; form in card con un campo in errore, checkbox, switch, select e un popover d'aiuto; dialog di conferma; toast con una regione live; stato vuoto. Solo HTML semantico e classi che Cirth ha già |
| `states.html` | Gli stati che la schermata non mostra: checkbox, radio e switch selezionati × disabilitati, invalid, valid; un segmented da sinistra a destra e uno da destra a sinistra |
| `app.css` | CSS applicativo: la shell, la posizione di toast e menu. È ciò che un'applicazione scrive oggi, perché Cirth non ha shell, pila né toast. Caricato in tutte le varianti, anche in `current`, prima del CSS provvisorio |
| `target/common.css` | CSS provvisorio comune alle tre varianti: densità, padding ottico, estremità arrotondate, icone, raggi concentrici, badge fusi con la superficie, toolbar, voce corrente della navigazione, token e pattern del motion, glider del segmented, focus con alone. Ogni blocco nomina la spec che lo possiederebbe |
| `target/bevel.css`, `flat.css`, `layered.css` | Profondità, luce e carattere del motion di ciascuna variante |
| `variant.js` | Sceglie variante, schema e stato aperto dai parametri dell'URL; apre il toast; contiene il ripiego per i comandi dei bottoni documentato nella pagina Modal. Non è Cirth |
| `tools/capture.cjs` | Catture, sequenze di fotogrammi, stati e misure (Chromium) |
| `tools/contrast.js` | Misure di geometria e contrasto nella pagina |
| `tools/spring.py` | La curva a molla, generata da un oscillatore smorzato |
| `tools/check-corrections.cjs` | Le verifiche delle correzioni alla C (righe, toast, breadcrumb, popover, bersagli dei link, assi, badge, gruppo) |
| `tools/measure-current.cjs` | Le misure dello stato attuale citate dalla spec quadro |
| `captures/screens/` | `<variante>-<schema>-<larghezza>-<stato>.png`: C (`layered`) e `current` × chiaro e scuro × 1440 e 390px × `screen` (menu, popover e toast aperti) e `dialog`; più `-1440-scrolled`, la barra superiore sopra il contenuto scorso |
| `captures/motion/` | `<variante>-light-<interazione>.png`: sequenze a 0, 50, 100, 150, 200, 300 e 500ms (DPR 2), con un `.json` delle animazioni in corso |
| `captures/states/` | `<variante>-light.png`, `-dark.png` e `-forced.png` da `states.html` |
| `captures/forced/` | La schermata in colori forzati emulati, per C e `current` |
| `captures/measures.json` | Geometria e contrasto di C e `current` per schema, larghezza e puntatore; `labels` misura le etichette sui pixel |
| `captures/measure-current.json`, `measure-v0.17.0.json` | Lo stato attuale e la 0.17.0, per la spec quadro |

## Le varianti

Tutte alla densità decisa (testo a 14px su 20px, controlli di 36px, righe
di 40px, 44px per ogni bersaglio con puntatore grossolano), con l'accento
magenta, i raggi di Cirth (6px i controlli, 9px i contenitori), in chiaro e
in scuro.

**A, bevel.** Materiali modellati dalla luce: bottoni con un
gradiente verticale da `l − 0.02 − 0.1c` a `l + 0.01`, un riflesso interno
di 2px a `l + 0.2` nel padding superiore e un contorno a `l − 0.15` che fa
da bordo; alla pressione la luce va verso l'interno e il contorno scende di
1px. Superfici rialzate con un riflesso sul bordo superiore e ombre a tre
strati (contatto, chiave, ambiente); campi incassati, più scuri della card
(1,14:1) con un'ombra interna in alto; bottone neutro come superficie
rialzata bianca. In scuro riflessi più forti invece delle ombre. Dialog,
menu e popover si aprono con la molla in 500ms e si chiudono accelerando.

**B, flat.** Le stesse regole di composizione, materiali piatti: tono e
bordi separano i livelli, i bottoni sono riempimenti pieni, il neutro è
grigio, solo gli overlay hanno ombra. Il motion resta percepibile senza
molla: overlay che decelerano in 220-260ms ed escono accelerando; un
bottone premuto si riduce del 3%.

**C, layered.** Fra le due: tela e barra laterale un passo più in basso, le
card galleggiano senza bordo su ombre morbide; barra superiore e overlay
traslucidi con sfocatura (si vedono in `*-1440-scrolled.png` e sul menu
aperto sopra la tabella); la voce corrente della navigazione è una
superficie rialzata; i bottoni hanno un gradiente di volume, salgono di un
livello all'hover e si posano alla pressione. Overlay con una molla e una
corsa lunga (scala da 94%, 24px) per rendere visibile il superamento.

**current.** La stessa pagina con la libreria di oggi (`dist/cirth.css` dai
sorgenti di `2b04d6433`), più `app.css`: il "prima".

## Regole comuni, con le misure

Chromium 149.0.7827.55, DPR 2, `dist/cirth.css` dai sorgenti di
`2b04d6433`; dati in `captures/measures.json`. Larghezza e puntatore sono
misurati separatamente: 1440 fine, 390 grossolano, 1440 grossolano, 390
fine.

| Regola (spec) | Formula | C | Oggi |
| --- | --- | --- | --- |
| Testo dell'interfaccia (1) | 14px su 20px; rem resta 16px | 14/20px | 16/24px |
| Altezza dei controlli (1) | 1lh + 2 × `--py` + 2 bordi, `--py` = 0.5em | 36px fine, 44px grossolano | 44px |
| Padding laterale (1) | `--py + (1lh − 1cap) × 0.5`, arrotondato al pixel | 7 × 12px; 11 × 16px grossolano | 8 × 16px |
| Testo dei campi (1) | 14px; almeno 16px se esiste un puntatore grossolano (`any-pointer`, zoom di iOS) | 14px / 16px | 16px sempre |
| Righe di tabella (1) | celle `(2.5rem − 1lh − 1px) / 2`; la label di selezione riempie la riga | 40px fine, 45px grossolano | 49px (41px in 0.17.0) |
| Bersagli che non sono controlli (1, 9) | navigazione, voci di menu, paginazione, opzioni del segmented, label delle scelte, label di selezione | 32-34px fine (scelte una riga, 20px; selezione 39px), 44px grossolano | 42-44px, scelte 24px |
| Badge (1, 3) | 12px su 16px, `py` 1px, lato `py + (1lh − 1cap)/2 + r(1 − π/4)·r/R` | 20px, lato 6,9px | 22px |
| Card (1, 2) | 16px dentro; bande a raggio − bordo | 16px, raggio 9px, bande 8px | 24px, bande 9px |
| Scelta del segmented (2) | concentrica: raggio della traccia − 2 bordi | 4px | 5px |
| Voci del menu (2) | regola dei raggi annidati: `max(R − d, R/2 + (r − R/2) · clamp(0, (d − R/2) / (R/2), 1))` con R 9px, d 5px, r 6px | 4,67px | 0 (righe quadrate in un pannello di 6px) |

Contrasto, chiaro / scuro. Le etichette dei bottoni e del menu sono misurate
sui pixel del loro riquadro di testo (testo reso trasparente, ogni pixel
confrontato con il colore dell'etichetta): il valore è il minimo.

| Contrasto (spec 3) | C, layered | Oggi |
| --- | --- | --- |
| Etichetta del primario | 5,18 / 8,16 | 5,06 / 7,86 |
| Etichetta del neutro | 14,66 / 12,93 | 8,93 / 9,92 |
| Etichetta del danger (tarato sul riempimento del brand) | 5,14 / 8,10 | 7,02 / 7,99 |
| Voce del menu (in C sopra il pannello traslucido) | 10,97 / 10,20 | 5,06 / 7,86 |
| Bordo di un campo sulla card | 4,28 / 4,06 | 3,78 / 4,06 |
| Fondo del campo sulla card (incasso) | 1 / 1 | 1 / 1 |
| Checkbox selezionata sulla card: bordo (il riempimento resta 5,02 / 2,17) | 6,21 / 6,14 | 5,02 / 2,17 |
| Scelta del segmented: bordo sulla traccia | 3,29 / 4,79 | 3,70 / 4,35 |
| Testo dei badge, minimo delle quattro famiglie mostrate (success, error, warning, secondary; il primary non è nella schermata) | 6,23 / 6,28 | 6,84 / 5,70 |
| Bordo dei badge (decorativo) | 1,46-1,83 / 1,67-2,01 | 1,34-2,23 / 1,32-3,16 |
| Testo d'errore a 12px sulla card | 13,27 / 11,31 | 13,31 / 11,26 |
| Anello di focus sulla card | 6,21 / 6,14 | 6,23 / 6,12 |

Il bordo della checkbox selezionata prende il ruolo di testo dell'accento
solo se il segno non è disabilitato e non ha `aria-invalid`: gli altri stati
tengono il colore della libreria (`captures/states/`).

Il motion, dalle animazioni registrate nelle sequenze (`captures/motion/*.json`):

| Pattern (spec 4) | C, layered | Oggi |
| --- | --- | --- |
| Dialog, entrata | scala da 94% e 24px in 420ms con la molla | opacità e 4px in 200ms |
| Dialog, uscita | 200ms accelerando, verso 97% | 200ms (uscita solo dove esiste `overlay`) |
| Menu e popover | 400ms con la molla: scala da 95% e 4px dal lato dell'ancora; opacità 220ms | 200ms, 4px e 99% |
| Toast | opacità 220ms, 16px di salita con la molla in 420ms | nessuno (non esiste) |
| Bottone | hover: sale di 1px e di un livello d'ombra; pressione: si posa | colore 200ms, 1px |
| Focus | anello subito, alone in 150ms che arriva a 6px dal bordo, 2px oltre l'anello | anello subito |
| Segmented | la scelta scorre in 280ms decelerando, dove esiste l'anchor positioning (con la molla usciva dalla traccia) | la vecchia scelta sfuma in 200ms |
| Righe di tabella | fondo all'hover in 150ms | nessuno |

La molla è un oscillatore smorzato (`tools/spring.py`, smorzamento 0,6),
circa 9% oltre l'arrivo. Su una scala da 95% il superamento vale circa lo
0,5% (1-3px su un dialog) e si legge come una decelerazione; la variante C
allunga la corsa perché si veda.

## Come guardarla

Dalla radice del repository, con `dist/` costruito (`npm run build`):

```sh
python3 -m http.server 8000
```

poi `http://localhost:8000/docs/audits/2026-12-04-visual-target/screen.html`
con i parametri `variant=bevel|flat|layered|current`, `theme=light|dark`,
`state=screen|dialog|none`; `states.html` accetta `variant` e `theme`.
"Roll back…" nel menu apre il dialog, "New deployment" il toast.

## Come rigenerare

In una copia isolata del working tree (`rsync` senza `node_modules`,
`.git`, `dist`, `docs/dist`, con `node_modules` collegato), `npm run build`,
poi da questa cartella:

```sh
node tools/capture.cjs <copia> all              # C e current; oppure screens | motion | measure | forced | states
node tools/capture.cjs <copia> all bevel flat   # A e B, non conservate
```

Le pagine sono servite da questo repository, `/dist/` dalla copia.

## Correzioni alla C dopo la scelta

L'audit visivo del 5 dicembre sulla variante C ha portato queste correzioni
al target, verificate in Chromium 149 con `captures/measures.json` e
`tools/check-corrections.cjs`; nessuna cambia la direzione scelta.

- Il toast lascia spazio in fondo alla pagina mentre è aperto: a 390px
  l'ultimo bottone resta 55px sopra il toast.
- Nelle tabelle che scorrono le celle stanno su una riga: a 390px le righe
  sono di 45px con puntatore grossolano e 40px con quello fine (erano 60px).
- A 390px il breadcrumb resta, su una riga sopra la ricerca; scorrendo
  resta fissa solo la riga della ricerca (71px visibili) e lo
  `scroll-padding` tiene il focus fuori dalla barra. Il popover d'aiuto è
  largo al massimo 22rem e sta almeno 16px dentro l'area che finisce al suo
  bottone (16px a 390, 352px di larghezza a 600 e 767). Filter sta accanto
  allo stato.
- Con puntatore grossolano i link dei record e del breadcrumb hanno un
  bersaglio di 44px, senza spostare l'impaginazione.
- Assi: il segno di selezione sta sull'asse interno della card, il
  breadcrumb sull'asse del titolo, il marchio sull'asse delle voci della
  barra laterale.
- In una riga selezionata un badge si mescola alla card, non alla tinta
  della selezione: il verde mescolato al magenta diventava grigio.
- La scelta del segmented scorre decelerando, senza la molla che la faceva
  uscire dalla traccia; i campi cambiano in 150ms come i bottoni; l'alone
  del focus arriva a 6px dal bordo e lascia 2px liberi prima del
  controllo vicino.
- Nella C il bottone di un `.group` prende il bordo del campo, non si
  solleva e si sovrappone di 1px al campo: il contorno resta continuo, con
  una sola linea alla giunzione. Barra superiore e overlay diventano opachi
  con `prefers-reduced-transparency: reduce`.
- Anche i segni di scelta cambiano in 150ms, alone compreso.
- Il 7 dicembre (D18): lo spazio tra due voci della barra laterale (2px; 4px
  nella riga stretta) e tra due link della paginazione (4px) apparteneva
  alla lista, non a un link: passando da una voce all'altra l'hover si
  spegneva e un clic lì non faceva nulla (10px morti su 202 nella barra
  laterale, da 9 a 12 su 153 nella paginazione, in tre motori). Ora ogni
  spazio appartiene alla voce che lo segue, con un `::before` trasparente
  su ogni voce tranne la prima; la barra della voce corrente passa al suo
  `::after`. `tools/check-corrections.cjs` misura 0px morti a 390 e 1440px.
  Le catture non cambiano: a 390px l'immagine è identica, a 1440px
  differiscono 77 pixel della paginazione (147 in scuro) di un solo livello
  su 255, per il posizionamento relativo dei link.
- Lo stesso giorno `tools/check-corrections.cjs` chiude i menu aperti prima
  delle prove di puntamento, perché il livello che chiude un menu con un
  clic fuori copriva la pagina, e calcola il bersaglio dei link dei record
  prima di scorrere la pagina, non dopo: con puntatore grossolano il link è
  di nuovo colpito 18px sopra e sotto il centro.

Restano come scelte o come temi delle spec, non come correzioni: il
sollevamento di 1px all'hover e lo spostamento di 0,5px alla pressione
(parte della C scelta; divergono dalla regola dell'audit sulla stabilità
dei bersagli e il maintainer li ha tenuti il 5 dicembre), il trigger "Actions" costruito come un campo
(perimetro della spec 9), la chiusura del dialog (difetto D8 della
libreria) e il riempimento
della barra superiore, che resta al 72%. In `states.html` la prima label
resta 8px più in alto delle altre: è il difetto D7, lasciato visibile;
il maintainer l'ha deciso il 7 dicembre (un margine inferiore su ogni
opzione) e lo implementa la spec 5.

## Limiti

- **Solo Chromium** per catture e misure. Il glider del segmented, provato
  a parte con lo stesso meccanismo, scorre in Chromium 149 e WebKit 26.5 e
  salta senza animazione in Firefox 151, che pure supporta l'anchor
  positioning. Firefox e WebKit non sono stati catturati.
- **Sequenze solo in chiaro**: giudicano tempi e ampiezze. Ogni fotogramma
  è ottenuto mettendo in pausa e spostando le animazioni, non registrando
  lo schermo: non mostra cali di fotogrammi.
- **Scuro solo con `data-theme`**: la pagina non prova
  `prefers-color-scheme` senza attributo.
- **Colori forzati emulati** in Chromium: non sostituiscono i temi a
  contrasto di Windows.
- **Puntatore ibrido**: il testo dei campi segue `any-pointer`, l'altezza
  dei controlli `pointer`. Su un portatile con touch e mouse un campo ha
  testo a 16px in 38px accanto a bottoni da 36px. Dichiarato, non risolto.
- **Funzioni recenti** usate liberamente. Sopra il floor: `round()`,
  `anchor()`, `anchor-scope`, `overlay`. Al floor secondo dati non
  verificati (registro della spec quadro): `@starting-style`,
  `allow-discrete`, `linear()`, colori relativi. Ogni spec verifica la
  sua riga e dà il ripiego.
- **CSS fuori dal layer**: il CSS provvisorio vince sulla libreria per
  layer, non per specificità, e riscrive gli stati che tocca. Nella libreria
  dovrà stare nel layer `cirth`.
- **Reduced motion non prototipato**: ogni movimento del target sta sotto
  `prefers-reduced-motion: no-preference`; con `reduce` la libreria azzera
  le transizioni (`src/utilities/_reduce-motion.scss`) e overlay e toast
  compaiono senza feedback. La sostituzione con dissolvenze brevi resta
  alla spec del motion.
- **Un menu `details` si chiude senza animazione**: l'uscita richiede
  `::details-content`, che il menu non usa.
- **Toast**: nessun modo di chiuderlo e nessuna durata; può coprire un
  elemento con il focus (WCAG 2.4.11), non verificato con la tastiera. La
  regione live sta nel popover e riceve il testo un fotogramma dopo
  l'apertura: una regione sempre presente fuori dal popover è più robusta
  (ricetta). L'annuncio non è stato provato con un lettore di schermo.
- **Segmented in toolbar**: l'override `container-type: normal` toglie il
  passaggio a colonna. Etichette lunghe, 320px e la spaziatura del testo di
  WCAG 1.4.12 non sono catturati.
- **Traslucenza**: nella cattura con il contenuto scorso la sfocatura della
  barra superiore si vede poco; il contrasto del breadcrumb sul vetro nella
  posizione di scorrimento peggiore non è misurato (osservato 4,75:1 in un
  punto).
- **Non catturati**: `prefers-contrast: more` e
  `prefers-reduced-transparency` (le regole esistono), hover di voci e
  righe, focus su voci del menu e nei `.group`, bottoni disabilitati, un
  campo disabilitato accanto ai campi incassati di A, 320px e le soglie
  intorno a 768px.
- **Peso**: le catture occupano circa 22MB.
- In WebKit 26.5 di Playwright, dopo che la riga stretta della barra
  laterale è scorsa, il puntatore non raggiunge più i link, nemmeno al loro
  centro; in Chromium e Firefox sì. Non riprodotto in Safari: resta un
  limite delle prove, non del target.


## Cosa hanno rivelato, per le spec

I difetti della libreria sono registrati da correggere in questa revisione
nella [spec quadro](../../../specs/application-first-direction.md#defects-to-fix)
(D1-D11 da questo lavoro; D12-D17 dalla revisione visiva del 2026-12-06; D18 dalla verifica degli spazi tra le voci del 2026-12-07), ciascuno con la spec o la fase che lo corregge; qui portano il
loro ID. Le righe senza ID sono vincoli per chi scrive le spec.

- In scuro la checkbox selezionata e lo switch acceso stanno a 2,17:1 sulla
  card, con riempimento e bordo dello stesso colore; il bordo nel ruolo di
  testo dell'accento li porta a 6,14:1 nella C, senza toccare disabilitato
  e invalid (D1, spec 3).
- In colori forzati (emulati) una checkbox o una radio selezionata e
  disabilitata perde il segno: un colore d'autore sostituisce `CanvasText`
  (D2, `captures/states/current-forced.png`).
- Nella navigazione impilata ogni link ha un bordo iniziale trasparente
  che i colori forzati dipingono, e la voce corrente un bordo inferiore
  trasparente: in colori forzati ogni voce ha una barra. Il target li
  toglie, così la barra della voce corrente è l'unica (D3).
- Un menu `details.dropdown` si anima solo alla prima apertura: chiuso e
  riaperto compare senza transizione. Verificato con tre aperture nella
  stessa pagina in Chromium 149; le sequenze mostrano la prima (D4).
- Il `::backdrop` dell'user agent (nero al 10%) compare subito, sotto il
  velo che Cirth sfuma: il primo fotogramma di ogni apertura era già
  grigio (D5).
- Le bande superiore e inferiore della card hanno il raggio della card
  invece del raggio meno il bordo (D6).
- Il ritmo fra fratelli dà 8px sopra ogni label di scelta dopo la prima
  anche dentro una griglia, che disallinea la prima cella (D7, misurato su
  `states.html` con la libreria di oggi).
- La chiusura del dialog è centrata su una riga alta quanto il testo dei
  controlli, non sulla riga del titolo: 5,5px sopra il centro del titolo
  con la libreria di oggi (D8).
- Alla densità nuova un badge `inline-block` alto quanto la riga la
  allunga di 1px con l'allineamento alla linea di base (D9).
- Alla densità nuova la label della cella di selezione, alta quanto i
  controlli (44px), porterebbe la riga a 64px; il target la tiene a 39px
  con puntatore fine e a 44px con quello grossolano (D10).
- Il ripiego dei comandi nella pagina Modal scrive
  `requestClose?.() ?? close()`: `requestClose()` restituisce `undefined`,
  quindi chiude sempre; `variant.js` usa la forma corretta (D11).
- I raggi annidati seguono la regola decisa il 5 dicembre (spec quadro,
  Decisions): concentrici vicino all'angolo del genitore, il proprio
  raggio da `d = R`, una retta in mezzo. Applicata solo dove la struttura
  mette il figlio contro l'angolo (spec 2).
- Una regola di spaziatura dei form fra label sorelle deve escludere le
  opzioni di un segmented: nel target, prima della correzione, le
  allungava fino a 50px quando il gruppo stava in un form (spec 1).
- La soglia minima di 16px del testo dei campi è voluta
  (`src/forms/_basics.scss`, zoom di iOS): la densità a 14px la conserva
  dove esiste un puntatore grossolano (spec 1).
- La libreria fissa `height` (non solo `min-block-size`) su campi e
  trigger del menu, e ridefinisce `--cirth-form-element-spacing-horizontal`
  sui bottoni (16px) e nei `.group` (32px): la formula del padding deve
  passare da lì (spec 1).
- Il `container-type: inline-size` del segmented fissa la larghezza delle
  opzioni alle soglie (85,84px per "All", "Live", "Failed"); in una toolbar
  il target usa l'override documentato `container-type: normal` (spec 1).
- Un riflesso chiaro su tutta la metà superiore dei bottoni colorati
  abbassa l'etichetta bianca sotto 4,5:1 (3,95:1 con il 16% di bianco); il
  riflesso di 2px della variante bevel sta nel padding e non la tocca
  (spec 3).
- Un badge mescolato a una superficie tinta perde la propria tinta (verde
  sul magenta della riga selezionata): la regola di fusione dei badge deve
  dire su quali superfici vale (spec 3).
- Un token come `--x: linear-gradient(var(--y) …)` si risolve dove è
  dichiarato: ridefinire `--y` su un elemento non lo cambia. Vale per ogni
  token composto della spec 3.
- Una tela derivata dalla superficie rialzata crea un riferimento
  circolare (la superficie deriva dalla tela) e invalida bordi e superfici:
  un preset deve dare la tela come valore (spec 7).
- `aria-label="Breadcrumb"` con la maiuscola non attiva il breadcrumb: è il
  contratto attuale (localizable breadcrumbs), e la via localizzabile è
  `.breadcrumb`, che il target usa; la spec 9 può rivalutarlo.
- Il menu a tendina presenta i link, non i bottoni: l'aspetto dei menu di
  comandi e il loro trigger sono diventati la correzione indipendente X1
  (spec 11, dropdown command rows).
