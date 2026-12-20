# Demo explorer: contratto e cronologia

Il demo explorer è runtime e CSS del sito: non cambia nulla di ciò che
Cirth distribuisce e non è una spec. La prima parte descrive il contratto
implementato il 14 novembre 2026, a partire dall'audit
[`documentation-review.md`](documentation-review.md) (D3, D9, D12), con la
toolbar rifinita il 15 novembre (R3 della revisione richiesta); la seconda
conserva, come cronologia, il progetto dell'11 novembre e
l'implementazione del 12, che non descrivono più il comportamento
corrente.

## Contratto implementato (14 novembre 2026, toolbar del 15 novembre, primitive del 16 novembre)

### Struttura

`buildDemo` in `docs/eleventy.config.js` emette, dagli stessi byte dello
snippet in `docs/src/content/demos/`:

```html
<figure class="docs-demo docs-explorer [docs-demo-narrow] [docs-demo-still]" data-explorer>
  <figcaption class="docs-demo-caption">…</figcaption>          <!-- solo still -->
  <div class="docs-explorer-toolbar" data-pagefind-ignore>
    <div class="docs-explorer-tools">
      <fieldset class="segmented docs-explorer-view" data-explorer-view>…Preview | Code…</fieldset>
      <button class="docs-explorer-copy secondary" data-explorer-copy data-explorer-js>
        <svg aria-hidden="true">copy</svg><span data-explorer-copy-label aria-hidden="true">Copy</span><span class="sr-only">Copy code</span>
      </button>
    </div>
    <div class="docs-explorer-appearance" data-explorer-js data-explorer-local>
      <span class="docs-explorer-scheme">
        <svg class="docs-explorer-light" aria-hidden="true">sun, regular e fill</svg>
        <input type="checkbox" role="switch" data-explorer-scheme autocomplete="off" aria-labelledby="docs-ex-N-scheme">
        <svg class="docs-explorer-dark" aria-hidden="true">moon, regular e fill</svg>
        <span class="docs-explorer-hint" id="docs-ex-N-scheme">Dark preview</span>
      </span>
      <label class="docs-explorer-preset">
        <span class="sr-only">Preview preset</span><span aria-hidden="true">Preset</span>
        <select data-explorer-preset autocomplete="off">Default, Material, Metro, Plain</select>
      </label>
    </div>
  </div>
  <div class="docs-demo-frame">
    <div class="docs-demo-preview" data-preview-preset="default" [inert]>
      <section class="docs-demo-body">…snippet…</section>
    </div>
    <p class="docs-demo-caption docs-demo-note">…</p>            <!-- form o link ?… -->
    <div class="docs-demo-source"><pre><code>…</code></pre></div>
  </div>
</figure>
```

Gli strumenti stanno sul fondo della pagina, sopra la cornice. Dal 17
dicembre 2026 (richiesta del maintainer) la cornice è `.docs-demo-frame`:
un riquadro sempre nel colore del codice (il livello recessed del sito),
con bordo e raggio della card e 8px di margine interno. In vista Preview
contiene un pannello con lo sfondo della pagina nel tema mostrato (preset e
schema della preview), con il bordo dei contenitori e il raggio dei
controlli (`d >= R` della regola dei raggi annidati); la nota, se c'è, sta
sotto, nello stesso pannello. In vista Code il codice sta direttamente sul
riquadro. Il `figure` resta una sola unità con strumenti, esempio, sorgente
e didascalia. Le classi sono del sito, salvo `.segmented` di
Preview/Code (dal 16 novembre): nessuna `.toolbar` o altra API pubblica. Le opzioni `narrow` e `still` restano; le miniature del
catalogo Recipes sono immagini e non hanno explorer.

Due gruppi nel DOM, nell'ordine visivo e di tabulazione: vista e Copy a
sinistra; schema e preset della preview a destra. La toolbar è un flex che
va a capo con `justify-content: space-between`: a larghezze ridotte il
gruppo destro va intero sotto il sinistro, nel suo ordine, senza `order`.
Tra i gruppi 32px, dentro un gruppo 12px. Le icone sono Phosphor (set già
usato dal sito, `iconPaths` in `eleventy.config.js`: copy, sun, moon e le
varianti fill da `@phosphor-icons/core` 2.1.1), dimensionate in em. La
toolbar è esclusa dall'indice di ricerca: le sue parole erano su ogni
pagina con demo e spingevano fuori risultati utili; anteprima e codice
restano indicizzati.

### Controlli

| Controllo | Comportamento |
| --- | --- |
| Preview / Code | `fieldset.segmented` della libreria (spec [choice presentation and motion](../specs/choice-presentation-and-motion.md)): pista, superficie scelta, focus e forced colors sono di Cirth. Il CSS del sito imposta solo le misure compatte (opzioni da 2rem, testo small) e `container-type: normal`, l'override documentato che tiene il gruppo in riga largo quanto le opzioni. Radio nativi seguiti da `:has()` in `style.css`: funzionano senza script e cambiano solo `display`, quindi campi e stato dell'esempio restano. La stessa primitiva, alla stessa misura, regola la larghezza della preview nelle pagine delle ricette. |
| Dark preview | Checkbox nativa con `role="switch"`, checked = scuro, due stati, nessun Auto. Nome stabile "Dark preview" via `aria-labelledby` verso `.docs-explorer-hint`, sempre nel DOM (nascosto solo con clip). Sole e luna ai due capi, `aria-hidden`, fuori dal controllo e inerti: un clic su di essi non cambia lo schema. Il lato mostrato ha l'icona piena (variante fill) e l'inchiostro forte, l'altro il contorno: segnale di forma, che resta in forced colors. I due disegni di ogni icona restano sovrapposti e si dissolvono l'uno nell'altro con `--cirth-transition`, solo con `prefers-reduced-motion: no-preference`; lo switch è quello della libreria, con il pomello che scorre solo nella stessa condizione. |
| Etichetta | `.docs-explorer-hint` compare sopra lo switch, dall'inizio del controllo, con `@media (hover: hover)` su hover e con `:focus-visible` dello switch. Sta nello spazio che la demo riserva sopra la toolbar (32px di margine) e tra le righe della toolbar (`--docs-explorer-hint-room`, 32px; 8px con `hover: none`, dove compare solo con il focus da tastiera): non copre controlli. Il margine superiore della demo è il maggiore tra 32px e quello spazio. Ogni controllo della toolbar ha `scroll-margin-block-start: 2rem`, così il focus che lo porta in vista lascia spazio all'etichetta sotto l'header sticky. Un clic su di essa non fa nulla. Escape la nasconde (`data-explorer-hint-dismissed`, senza `preventDefault`); torna con il prossimo hover o focus che arriva da fuori del controllo. Nessun `title`, `aria-describedby` o `role="tooltip"`. |
| Preview preset | `select` nativa, nome "Preview preset" (testo `sr-only`; la parola visibile "Preset" è `aria-hidden`). Default più i preset di `src/presets/` (`listPresetNames`), mai un elenco scritto a mano. |
| Copy | Testo visibile "Copy" con icona decorativa; nome stabile "Copy code". Copia il `textContent` del codice: esattamente lo snippet, comprese le eventuali CSS e script della ricetta, senza nulla del preset o dello schema scelti. Riuscita e rifiuto annunciati in `[data-copy-status]`; la parola visibile diventa "Copied" o "Not copied" per due secondi, contati dall'ultimo clic. |

In vista Code il preset e lo schema restano al loro posto, disabilitati
(fuori dalla sequenza di Tab).
La nota per esempio (`data-explorer-requirements`, che ripeteva cosa
serve alla pagina per riprodurre il preset e lo schema scelti) è rimossa il
17 dicembre 2026 (maintainer): lo dice una volta Installation, in "Next
steps", e Presets ricorda che il codice è lo stesso in ogni preset. Il
codice copiato non cambia mai. Copy è il pulsante `.secondary` della
libreria; il sito ne imposta solo l'icona accanto alla parola.

### Stato

- All'inizializzazione (`explorer.js`) ogni preview prende lo schema
  effettivo del sito come `data-theme` esplicito e il preset Default; lo
  switch e la select lo dichiarano. Da quel momento la preview è
  indipendente: i suoi controlli non toccano radice, header, altre demo o
  storage, e cambiare Site appearance non la raggiunge.
- Un preset si applica solo dopo il caricamento del suo foglio. Ogni scelta
  è numerata: una risposta arrivata dopo una scelta successiva viene
  ignorata. Un caricamento fallito lascia la preview com'era, riporta la
  select al valore applicato e lo annuncia; la scelta successiva riprova.
- Cambiare preset o schema imposta solo attributi sulla preview: lo snippet
  non viene ricreato e i suoi script non vengono rieseguiti.
- I controlli locali sono `autocomplete="off"`: tornando dalla cronologia
  la pagina riparte dallo stato d'arrivo, oppure, da bfcache, ritrova
  controlli e resa com'erano; `pageshow` riallinea la preview ai controlli.
- Primo paint: con script, `base.njk` marca la radice (`data-docs-js`)
  prima del paint, quindi gli strumenti occupano già il loro spazio; i
  controlli locali restano `visibility: hidden` e senza transizioni finché
  `explorer.js` non ha impostato lo stato (`data-explorer-ready`): lo
  script calcola lo stile una volta per tutte le preview prima di segnarle
  pronte, quindi uno switch impostato su uno schema scuro del sito non
  anima al primo render. La preview mostra il
  Default da subito grazie al foglio statico; senza `data-theme` proprio
  segue lo schema della radice, come prima dell'inizializzazione.

Site appearance, nell'header, resta per leggere il sito e per osservare
Foundations e token nel preset globale: lista "Site appearance", select
"Site preset" (prima "Color preset", nome inesatto perché un preset cambia
anche tipo, spazi, raggi e movimento) e toggle "Dark site".

### Isolamento della presentazione

Scelta: light DOM, con asset dei docs generati dal CSS compilato. Nessun
iframe, shadow DOM o preset globale caricato come se fosse locale.

`scripts/lib/preview-scope.js` legge il CSS compilato dai sorgenti
(`generated/cirth-docs.css`, `generated/presets/<nome>.css`) con postcss e
postcss-selector-parser e riscrive solo i selettori; le dichiarazioni non
vengono mai scritte né modificate. `scripts/build-docs.js` produce:

- `generated/preview/default.css`: tutto il tema di default ristabilito su
  ogni preview che porta `data-preview-preset`, qualunque sia il preset del
  sito. Caricato staticamente da `base.njk` sulle pagine con demo.
- `generated/preview/<preset>.css`: il preset sulla preview con
  `data-preview-preset="<preset>"`. Caricato una volta, condiviso tra le
  demo, alla prima scelta.

| Selettore originale | Selettore spostato |
| --- | --- |
| `:root`, `:where(:root)`, `html` | la preview |
| `:root:where(<test di schema>)` | la preview senza schema proprio, se la radice passa il test |
| `:where([data-theme=x])` | la preview o un suo elemento che forza x, e la preview senza schema proprio sotto una radice che forza x |
| `body` | `.docs-demo-body`, il figlio della preview |
| `:host…`, `.cirth…`, `body > …`, `html:has(…)` | omesso: non ha corrispondenti in una preview in light DOM, o appartiene alla pagina |

Ogni selettore spostato ha la specificità dell'originale più quella di una
classe: tra loro vincono e perdono come nella libreria, e sulla preview
superano le regole di radice e di schema del sito, che lì pesano zero. Il
preset locale viene dopo il default nello stesso layer `cirth`, quindi lo
sovrascrive come in una pagina; tornare a Default o passare da Material a
Plain rimuove ogni differenza, perché il default è sempre ristabilito
sotto. Tutti i token dei preset sono dichiarati anche dalla radice del
default, condizione verificata durante il prototipo.

`.docs-demo-body` rappresenta il `body`: il pass di stampa della libreria
dichiara gli inchiostri sul body, e un token derivato sulla radice va
calcolato prima che il body ne sostituisca gli input. Senza questo
elemento, in stampa i token derivati collassavano sull'inchiostro. È una
`section` senza nome, cioè un box generico, perché come il body è un
contenitore a blocco: il flusso della libreria applica tra i suoi figli
tutte le relazioni, mentre in un `div` applicherebbe solo quelle del testo
(`specs/application-layout.md`).

Le regole del sito su `.docs-demo-preview` sono ridotte al padding dello
stage (attraverso `--cirth-spacing`, quindi del preset locale) e al clip
orizzontale. Canvas, inchiostro, tipo e interlinea arrivano dal tema
spostato; `--docs-cirth-line-height` e le due eccezioni di
`check-demo-boundary.js` sono state rimosse.

### Senza JavaScript e stampa

Senza script restano l'esempio, nel Default e nello schema del lettore, e
il cambio Preview/Code; preset, schema e copia non sono disegnati. In
stampa si stampano preview e codice; strumenti e nota no.

### Prove

#### Eseguite il 15 novembre 2026 (toolbar e landing rifinite)

In una copia isolata del working tree (build di `dist/` e dei docs nella
copia), Playwright 1.61 con Chromium 149.0.7827.55, Firefox 151.0 e WebKit
26.5, su macOS:

- `tests/docs-explorer.spec.js` e `tests/docs-navigation.spec.js`: 155
  passati, 4 saltati per scelta (controlli di markup solo in Chromium),
  nei tre motori. Coprono: due gruppi e ordine dei controlli; icone
  decorative fuori dal controllo e inerti; nome stabile dello switch in
  ogni stato, etichetta su hover e focus, Escape, clic sull'etichetta senza
  effetto; etichetta dentro la colonna e senza intersezioni con controlli,
  anteprima o elementi interattivi sopra la demo (320, 390, spaziatura
  WCAG, root al 200% a 320); icona piena sul lato mostrato, anche in forced
  colors; Copy con nome stabile e parola visibile per due secondi; target
  di 24px o più; ricerca che indicizza anteprima e codice, non la toolbar.
- `tests/docs-boundary.spec.js` e `tests/docs-stack.spec.js`: 776 passati, 4
  saltati, nei tre motori (sulla toolbar prima della correzione
  dell'etichetta fuori dal label; la parità dei preset non dipende da
  quella modifica). `npm run check:demo-boundary`: verde.
- Misure: contrasto delle icone sullo sfondo, per schema e preset del sito,
  da 5,95:1 (icona attenuata) a 17,79:1; switch 43×24px; etichetta 26px di
  altezza in uno spazio di 32px. Testo ingrandito nei modi reali: zoom del
  browser al 200% a 1280px (viewport CSS 640, Chromium) e testo predefinito
  a 32px (Chromium via CDP `Page.setFontSizes`, Firefox con
  `font.size.variable.x-western`): colonna singola, etichetta nella colonna,
  nessun controllo coperto, nessuno scroll orizzontale.
- Non eseguiti: screen reader, Windows High Contrast reale (solo
  emulazione), touch reale, zoom al 400% reale (solo viewport 320).

#### Ereditate dall'implementazione del 14 novembre

Eseguite il 14 novembre 2026 in una copia isolata del working tree (build
di `dist/` e dei docs nella copia), Playwright 1.61.1 con Chromium
149.0.7827.55, Firefox 151.0 e WebKit 26.5, su macOS, sulla toolbar
precedente (un solo gruppo, testi Light/Dark):

- `tests/docs-boundary.spec.js`, matrice di parità: ogni preset locale
  (Default, Plain, Material, Metro) in chiaro e scuro, con il sito in un
  altro preset e nell'altro schema. Confronta aspetto e box di ogni
  elemento con una pagina che carica solo `dist/cirth.min.css` e
  `dist/presets/<nome>.min.css`, e il valore di ogni token dichiarato su
  ogni elemento con una pagina che carica gli stessi fogli compilati dai
  sorgenti (un custom property conserva la grafia del foglio, e quello
  distribuito è minificato). Casi: campo, card, tabella, dialog aperto nel
  top layer con `::backdrop`, popover aperto, token in stampa; passaggi
  successivi Material, Plain, Default; contrasto aumentato con movimento
  consentito; schemi annidati in un preset che ridefinisce i derivati.
  Esito: 36 su 36 nei tre motori.
- `tests/docs-explorer.spec.js`: nomi e ruoli, tastiera, ID unici, stato
  iniziale e indipendenza, nota dei requisiti, vista Code, script non
  rieseguiti, copia, caricamento fallito e risposte fuori ordine,
  cronologia, stampa, 320 e 390px, spaziatura WCAG, testo al 200%, primo
  paint, still, catalogo senza controlli, nomi di Site appearance, colori
  forzati. Esito: 69 su 69 nei tre motori.

Gli alfa sono confrontati a 8 bit: Lightning CSS minifica `37.5%` in
`#00000060`, che Firefox legge 0,376.

### Limiti noti

- Una regola discendente legata allo schema scuro della radice
  (`:where([data-theme=dark]) [aria-busy=true].contrast::before`) raggiunge
  anche una preview mostrata in chiaro dentro un sito scuro. È lo stesso
  limite della libreria per un sotto-albero chiaro in una pagina scura;
  nessuna demo attuale usa quel caso.
- Le unità `rem` restano quelle della radice del sito: nessun preset
  cambia la dimensione del testo della radice, condizione da riverificare
  se un preset futuro lo facesse.
- La verifica con screen reader dei controlli non è stata eseguita (né il
  14 né il 15 novembre).
- In forced colors (emulazione Chromium e Firefox) il pomello dello switch
  di Cirth prende il colore della traccia: difetto della libreria
  (`src/forms/_checkbox-radio-switch.scss`, nessuna regola forced-colors per
  il `::before`), fuori dal perimetro di questo lavoro, che non modifica gli
  SCSS. Nella toolbar lo stato resta leggibile dalla forma delle icone; la
  pagina dello switch e la guida Accessibility dichiarano il limite.
- Con `hover: none` e una tastiera fisica, l'etichetta che compare con il
  focus può coprire la prima riga della toolbar: è transitoria e si chiude
  con Escape. Un tocco sull'etichetta non arriva al controllo sotto: il
  primo tocco va a vuoto, poi l'etichetta sparisce perché lo switch perde
  il focus. Compromesso scelto perché su touch la fascia di 32px restava
  sempre vuota (test con contesto touch in Chromium e WebKit; Firefox non
  emula il touch in Playwright).
- Sopra la toolbar di una demo still la riga della richiesta è a 8px:
  l'etichetta può coprirla durante l'hover (testo passivo, transitorio,
  Escape la chiude). Accettato.

## Cronologia

Le sezioni seguenti sono la storia del progetto. Descrivono il
comportamento dell'11 e del 12 novembre (selettore Auto/Light/Dark, banda
della toolbar dentro la cornice, preview che seguiva il preset del sito),
non quello corrente.

### Requisiti (U4)

Una cornice riconoscibile come strumento dei docs; vista Anteprima/Codice;
copia del codice completo; un selettore Auto/Chiaro/Scuro locale alla demo,
distinto dai preset; un fondo dell'anteprima che non ingrigisce il
componente; codice leggibile nei due schemi. Il runtime resta nel sito;
Cirth distribuisce solo CSS.

### Stato di partenza, 11 novembre 2026

`buildDemo` in `docs/eleventy.config.js` emette, dagli stessi byte dello
snippet in `docs/src/content/demos/`:

```html
<figure class="docs-demo [docs-demo-narrow] [docs-demo-still]">
  <figcaption class="docs-demo-caption">…</figcaption>   <!-- still o nota -->
  <div class="docs-demo-preview" [inert]>…snippet…</div>
  <div class="docs-demo-source"><pre><code>…</code></pre></div>  <!-- o details -->
</figure>
```

Lo stage è recessed e dichiara `--cirth-surface`; `base.njk` inietta il
pulsante di copia sui `pre` (salta quelli dentro l'anteprima) e polyfilla i
comandi dei dialog nelle anteprime. Dall'11 novembre una demo viva con un
form senza `action` o con link `?…` porta una didascalia che dice che il
sito non ha un server (A9).

### Architettura scelta

Markup completo emesso da Eleventy e un modulo leggero in light DOM,
`docs/public/explorer.js`, con un solo listener delegato sul documento.
Niente custom element, shadow DOM o iframe per le demo: la parità con il
CSS distribuito è già garantita da `check-demo-boundary.js` e da
`docs-boundary.spec.js`, i dialog devono aprirsi nel top layer della
pagina, e Pagefind deve indicizzare anteprima e codice. Un custom element
in light DOM resta una variante di confezionamento adottabile in seguito
con lo stesso markup, se servirà un'API per istanza.

### Markup proposto

```html
<figure class="docs-demo docs-explorer" data-explorer>
  <figcaption class="docs-demo-caption">…</figcaption>            <!-- invariato -->
  <div class="docs-explorer-toolbar">
    <fieldset class="segmented">
      <legend class="sr-only">View</legend>
      <label><input type="radio" name="ex-ID-view" value="preview" checked> Preview</label>
      <label><input type="radio" name="ex-ID-view" value="code"> Code</label>
    </fieldset>
    <fieldset class="segmented">
      <legend class="sr-only">Scheme</legend>
      <label><input type="radio" name="ex-ID-scheme" value="auto" checked> Auto</label>
      <label><input type="radio" name="ex-ID-scheme" value="light"> Light</label>
      <label><input type="radio" name="ex-ID-scheme" value="dark"> Dark</label>
    </fieldset>
    <button type="button" class="outline secondary" data-explorer-copy>Copy code</button>
  </div>
  <div class="docs-demo-preview">…snippet…</div>
  <div class="docs-demo-source"><pre><code>…</code></pre></div>
</figure>
```

- **Vista.** Radio nativi stilizzati da `fieldset.segmented`, alternati
  con `:has()` dal CSS del sito: senza script la vista cambia, la tastiera
  è quella dei radio (frecce dentro il gruppo, Tab fra i gruppi), nessuna
  ARIA simulata. APG Tabs solo se la revisione a11y chiede la semantica
  "tab"; in quel caso il markup cambia e il modulo gestisce il roving
  tabindex. Il cambio di vista usa solo `display`, così lo stato dei campi
  dell'anteprima si conserva.
- **Tema locale.** "Auto" non mette attributi; "Light" e "Dark" mettono
  `data-theme` sull'anteprima. Verificato dall'audit nei tre motori: il
  blocco scuro della libreria è `:where([data-theme="dark"])` e i token
  con `light-dark()` si risolvono dove sono usati. L'anteprima deve quindi
  dipingere canvas e inchiostro propri (come il wrapper `.cirth` della
  home), altrimenti testo e fondo ereditati restano quelli del sito. Il
  tema locale non tocca la radice né `localStorage`, e non ha nulla a che
  vedere con i preset, che restano un foglio globale scelto
  nell'intestazione.
- **Senza script.** Vista e tema funzionano con i radio e `:has()`; il
  pulsante di copia è emesso `hidden` e il modulo lo mostra. In stampa
  entrambi i pannelli sono visibili e la toolbar no.
- **Copia.** Il pulsante copia il `textContent` del `code` dello stesso
  figure (gli stessi byte dello snippet) e annuncia riuscita o fallimento
  nella live region esistente di `base.njk`. Il pulsante sul `pre` resta
  finché `docs-boundary` non passa al nuovo.
- **ID unici per pagina.** `name` dei radio e ogni `id` dello snippet
  devono essere unici nella pagina: una trasformazione di build (dopo
  `refuseListings`) raccoglie gli `id` di tutte le anteprime e fallisce se
  due coincidono. Gli snippet non vengono riscritti: un conflitto si
  corregge nello snippet.

### Fondo dell'anteprima

Il componente siede sul livello della pagina: l'anteprima dipinge il
canvas (`--cirth-background-color`) e ribatte `--cirth-surface` a esso; la
cornice è un bordo contenitore con il raggio della card e la toolbar su una
banda; il codice sta sul livello recessed, leggibile nei due schemi con
l'evidenziazione già generata a build. Una demo che ha bisogno di uno
stage (la tabella incorniciata, che oggi si appoggia al recessed) va
verificata caso per caso: la cornice della tabella dipinge già il raised e
resta leggibile sul canvas.

Eccezione in `scripts/check-demo-boundary.js`: oggi la regola permessa è
`--cirth-surface` su `.docs-demo` e `.docs-recipe-thumb`; diventa
`--cirth-surface` sull'anteprima (che ora dipinge il canvas), con
`background-color` e `color` su quel solo selettore, e nessuna regola che
raggiunga un componente dentro l'anteprima.

### Confine con la libreria

La toolbar usa componenti di Cirth (`fieldset.segmented`, pulsanti) senza
restilizzarli; il CSS della cornice sta in `docs/src/styles/style.css` e
non seleziona nulla dentro `.docs-demo-preview`. Nessuna classe, token o
runtime nuovo nella libreria; gli archivi in `docs/versions/` restano
congelati con il markup vecchio.

### Migrazione dei controlli e dei test

| File | Oggi | Dopo |
| --- | --- | --- |
| `scripts/check-demo-boundary.js` | contenitori `docs-demo`, `docs-demo-preview`, `docs-recipe-thumb`; `--cirth-surface` permesso su `.docs-demo` | aggiunge `docs-explorer` e `docs-explorer-toolbar`; l'eccezione di superficie passa all'anteprima come sopra |
| `scripts/check-a11y.js` | apre `.docs-demo-preview dialog` e `[popover]` | invariato nei selettori; aggiunge i due schemi locali di una demo per pagina |
| `tests/docs-boundary.spec.js` | copia dal pulsante sul `pre`, incolla sotto `cirth.min.css`, confronta markup, aspetto e box; caso `surface:` per lo stage recessed | copia dal pulsante della toolbar; il caso di superficie diventa il canvas; la nota A9 resta nella figure |
| `tests/docs-stack.spec.js` | legge `.docs-demo-preview` e `.docs-demo-source pre` | invariato per i selettori; la cornice si misura sulla nuova banda |
| `tests/docs-explorer.spec.js` (nuovo) | | commutazione senza script; tastiera e nomi dei controlli; campi conservati al cambio di vista e di tema; tema locale che non tocca radice né `localStorage`; copia riuscita e fallita annunciate; stampa con entrambi i pannelli; nessun salto di layout al caricamento; Pagefind che indicizza anteprima e codice |

Le opzioni `still` e `thumb` restano: una `still` ha la toolbar senza il
selettore di vista se il codice è aperto per scelta (`open`), e la
miniatura delle Recipes non ha toolbar.

### Prova prima del codice

Prototipo su cinque demo (Card, Modal, Framed table, Notice summary, una
pagina di dettaglio di ricetta), revisione a11y sulla scelta radio/APG Tabs
e sul tema locale, revisione UX sulla cornice e sul fondo, in chiaro e
scuro, 1440 e 390px. Poi il markup di `buildDemo`, il modulo, il CSS e la
migrazione della tabella sopra, e le baseline visuali rigenerate una volta
sola con autorizzazione.

### Implementazione, 12 novembre 2026

Realizzato come sopra (Eleventy più modulo leggero in light DOM, nessun
custom element, shadow DOM o iframe), con queste differenze, ciascuna
verificata nel browser:

| Progetto | Implementato | Motivo |
| --- | --- | --- |
| Toolbar con `fieldset.segmented` della libreria | Radio nativi in `fieldset.docs-explorer-switch`, legend `sr-only`, stilizzati da `style.css` come segmenti compatti (radio trasparente sopra l'etichetta) | `.segmented` chiede 6,5rem per opzione: a 320px la toolbar andava su tre righe. La toolbar è chrome del sito, non un componente dell'esempio |
| Anello di focus su `:focus-visible` | Su `:focus` per i segmenti | WebKit non applica `:focus-visible` a un radio raggiunto con le frecce: l'anello spariva in Safari |
| Copia e tema emessi `hidden` e mostrati dal modulo | Visibili dal primo paint quando `base.njk` ha marcato la radice con `data-docs-js`; senza script non sono disegnati | Nessuno spostamento del layout al caricamento |
| Opzione `open` per aprire il codice | Rimossa: ogni demo parte dall'anteprima, il codice è a un clic | Una pagina più corta; un'opzione senza effetto sarebbe stata debito |
| Pulsante "Copy code" | "Copy" visibile con " code" in `sr-only` (nome accessibile "Copy code") | Toolbar su due righe a 320px |
| Il pulsante di copia sul `pre` resta finché i test migrano | Rimosso dentro le demo; `docs-boundary` copia dal pulsante della toolbar | Due pulsanti di copia per la stessa cosa |
| `check-a11y` con i due schemi locali | Non modificato | Gli schemi locali sono coperti da `tests/docs-explorer.spec.js` (il canvas locale coincide con quello di una pagina nello stesso schema); axe gira già sulle pagine in entrambi gli schemi |

Il canvas: l'anteprima dipinge `--cirth-canvas` del proprio schema e lo
dichiara in `--cirth-surface`; la cornice ha bordo contenitore e raggio
della card, la toolbar una banda sul livello raised, il codice il livello
recessed. Le demo di tabelle larghe sono state avvolte in una regione
scorrevole: la cornice, con `overflow: clip`, le tagliava a 320 e 390px
(già prima del cambio).

Prove: `tests/docs-explorer.spec.js` (senza script, tastiera nei tre
motori, nomi, ID unici, schema locale che non tocca radice né storage,
campi conservati, dialog nel top layer con lo schema locale, copia
riuscita e rifiutata annunciate, stampa, 320/390px, nessun salto,
still, Pagefind, colori forzati) e il confronto di parità di
`tests/docs-boundary.spec.js` su ogni demo del sito.
