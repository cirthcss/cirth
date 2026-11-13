# Demo explorer: nota di progetto

Stato: progetto scritto l'11 novembre 2026 per il requisito U4 del
maintainer. **Implementato il 12 novembre 2026** su tutte le demo del
sito corrente; le differenze dal progetto sono nella sezione finale. Non è
una spec: il demo explorer è runtime e CSS del sito, e non cambia nulla di
ciò che Cirth distribuisce. Gli audit e i prompt di quei giorni sono stati
rimossi il 13 novembre; le decisioni restano qui.

## Requisiti (U4)

Una cornice riconoscibile come strumento dei docs; vista Anteprima/Codice;
copia del codice completo; un selettore Auto/Chiaro/Scuro locale alla demo,
distinto dai preset; un fondo dell'anteprima che non ingrigisce il
componente; codice leggibile nei due schemi. Il runtime resta nel sito;
Cirth distribuisce solo CSS.

## Stato attuale, da cui si parte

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

## Architettura scelta

Markup completo emesso da Eleventy e un modulo leggero in light DOM,
`docs/public/explorer.js`, con un solo listener delegato sul documento.
Niente custom element, shadow DOM o iframe per le demo: la parità con il
CSS distribuito è già garantita da `check-demo-boundary.js` e da
`docs-boundary.spec.js`, i dialog devono aprirsi nel top layer della
pagina, e Pagefind deve indicizzare anteprima e codice. Un custom element
in light DOM resta una variante di confezionamento adottabile in seguito
con lo stesso markup, se servirà un'API per istanza.

## Markup proposto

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

## Fondo dell'anteprima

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

## Confine con la libreria

La toolbar usa componenti di Cirth (`fieldset.segmented`, pulsanti) senza
restilizzarli; il CSS della cornice sta in `docs/src/styles/style.css` e
non seleziona nulla dentro `.docs-demo-preview`. Nessuna classe, token o
runtime nuovo nella libreria; gli archivi in `docs/versions/` restano
congelati con il markup vecchio.

## Migrazione dei controlli e dei test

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

## Prova prima del codice

Prototipo su cinque demo (Card, Modal, Framed table, Notice summary, una
pagina di dettaglio di ricetta), revisione a11y sulla scelta radio/APG Tabs
e sul tema locale, revisione UX sulla cornice e sul fondo, in chiaro e
scuro, 1440 e 390px. Poi il markup di `buildDemo`, il modulo, il CSS e la
migrazione della tabella sopra, e le baseline visuali rigenerate una volta
sola con autorizzazione.

## Implementazione, 12 novembre 2026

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
