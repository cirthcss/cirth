# Audit della documentazione e proposta di navigazione

Data: 14 novembre 2026. Stato: **implementato nel working tree il 14
novembre 2026 e rifinito il 15 novembre, non committato**; lo stato per
punto è nelle sezioni "Revisione richiesta", "Stato della rifinitura" e
"Stato dell'implementazione". Il resto del documento è l'audit e la proposta come furono
scritti, e non va letto come descrizione del comportamento corrente. Né
l'audit né l'implementazione modificano il contratto del pacchetto.

Vincolo confermato dal maintainer: **Examples resta nella navigazione
principale e conserva la pagina Coming soon**, per rendere visibile agli
utenti ciò che è in preparazione. Non va rimosso o nascosto durante questo
riordino.

La successiva richiesta del 15 novembre è raccolta nell'
[audit di interazione e motion](interaction-and-motion-review.md), con prove
nuove e spec Draft per la libreria. Supera la preferenza di mantenere la
colonna destra riservata sulla landing: ora l'overview deve occuparne lo
spazio. Include anche la conversione richiesta di `check:size` in report
informativo. Le sezioni seguenti conservano lo stato e le prove del lavoro
precedente; non sono verifiche dei nuovi Draft.

## Revisione richiesta dopo l'implementazione

14 novembre 2026, implementata il 15 novembre: vedi
[Stato della rifinitura](#stato-della-rifinitura-15-novembre-2026). Il
testo che segue è la proposta come fu scritta.

Questa revisione sostituisce le indicazioni originarie su larghezza della
landing, contenuti sotto le card, ordine e testi visibili degli strumenti.

| ID | Direzione aggiornata | Stato |
| --- | --- | --- |
| R1 | Overview con titolo, una frase introduttiva e card. Eliminare tutorial, demo e liste di approfondimento dalla landing, conservandone l'accessibilità in destinazioni appropriate. | Implementato il 15 novembre |
| R2 | Conservare la stessa griglia, larghezza e posizione del contenuto delle altre pagine. Riservare la colonna destra anche senza TOC; non annunciare un indice vuoto. | Implementato il 15 novembre (scrollbar classiche non verificate) |
| R3 | Toolbar: Preview/Code e Copy con icona a sinistra; switch con sole icone sole/luna e preset a destra, in questo ordine. Nomi accessibili tramite testo sr-only; icone decorative. | Implementato il 15 novembre; il nome dello switch passa per `aria-labelledby` (vedi sotto) |
| R4 | Revisione editoriale dell'intera documentazione corrente con tono istruttivo, tecnico e più conciso. Conservare spiegazioni necessarie, MDN e accuratezza. | Eseguita il 15 novembre; copertura nel registro sotto |

Per la landing raccomando sei card con destinazioni reali: Get started,
Reference, Foundations, Customization, Patterns, Recipes. Reference può
portare a un indice dedicato `/reference/`, generato dai gruppi pertinenti
di `nav.js`, dove trasferire i collegamenti oggi in `#reference`. Non lasciare
una card che punta a un anchor rimosso o alla prima pagina di un riferimento
presentandola come indice completo. Aggiornare i link interni al vecchio
anchor; per i link esterni mantenere un alias di frammento con destinazione
utile, senza ripristinare le sezioni eliminate.

La colonna destra è spazio di layout: non richiede un `nav` vuoto, un titolo
On this page senza link o un elemento focusabile. Sotto il breakpoint che
mostra il TOC le pagine seguono le stesse regole responsive esistenti.
Verificare coordinate e larghezza della colonna centrale a parità di viewport,
anche vicino ai breakpoint. Gestire il gutter della scrollbar se causa
spostamenti tra pagine corte e lunghe.

Per i controlli usare due gruppi nel DOM, nell'ordine visuale. Copy mantiene
il testo visibile e aggiunge l'icona. Il cambio Light/Dark resta uno switch
nativo a due stati con nome stabile Dark preview e icone sole/luna nascoste
all'albero di accessibilità. Il testo sr-only sostituisce i testi visivi,
senza moltiplicare i nomi annunciati. Lo stato deve restare riconoscibile
anche senza distinguere i colori; una descrizione breve su hover/focus può
aiutare a interpretare le icone, senza diventare l'unico nome del controllo.

Per i testi raccomando **inglese tecnico semplificato ispirato a STE**, con
terminologia web esplicita. L'80% esprime una direzione, non una percentuale
misurabile o una dichiarazione di conformità. ASD-STE100 comprende regole e
un dizionario controllato; il suo stesso gruppo di manutenzione distingue
l'adozione dei principi dall'uso completo dello standard.
Fonti: [descrizione ufficiale](https://www.asd-ste100.org/about_STE.html),
[FAQ ufficiali](https://www.asd-ste100.org/STE_faq.html).

La [proposta editoriale](editorial-style.md) contiene regole, eccezioni ed
esempi. Prima applicarla a tre pagine rappresentative, poi estendere la
revisione per gruppi con controllo della fedeltà tecnica. Non imporre una
quota di parole eliminate o la stessa struttura lunga a ogni pagina.
Examples conserva il vincolo già confermato.

Il prompt di rifinitura (`docs/documentation-refinement-prompt.md`, non nel repository) riguarda
questa revisione. Il primo prompt resta come documento dell'intervento
già eseguito, non va rilanciato per ripristinare la proposta originaria.

## Stato della rifinitura (15 novembre 2026)

Eseguita su `docs/documentation-refinement-prompt.md` (non nel repository)
nel working tree condiviso, senza commit. Build e suite in una copia
isolata; snapshot di partenza del 14 novembre, 21:52Z. Examples e la
pagina Coming soon sono invariati: sorgenti identici e pagina generata
identica byte per byte.

### Cosa è cambiato

- **Landing `/docs/`** (R1, R2): titolo, una frase, sei card con un link
  ciascuna (Get started, Reference, Foundations, Customization, Patterns,
  Recipes). Stessa griglia e misura delle altre pagine: la track del TOC
  resta riservata senza elementi; rimossi `toc: false`,
  `docs-layout-wide`, il `max-width: 58rem` e lo snippet `docs-start`
  (Installation mostra già lo stesso esempio). `#reference` è sull'`li`
  della card Reference e `:target` la segna (in forced colors con un
  tratteggio sull'`li`, distinto dal focus); `scroll-margin-block-start:
  min(14rem, 25dvh)` lascia in vista titolo e frase dove c'è spazio.
- **Indice `/reference/`** (nuovo, `pages/reference/index.md`): un `h2` e
  una lista per ogni gruppo di `nav.js` con `reference: true`; voce
  Reference nel gruppo Start, fuori dal pager; il pager delle guide va a
  `/reference/`. I link Before shipping sono in Next steps di Installation
  e restano in sidebar.
- **Toolbar** (R3): contratto in [`demo-explorer-design.md`](demo-explorer-design.md).
  Due gruppi (vista e Copy; schema e preset), icone Phosphor del sito,
  switch con nome stabile via `aria-labelledby`, icona piena sul lato
  mostrato, etichetta su hover e focus che non copre controlli, Copy con
  nome stabile, toolbar fuori dall'indice di ricerca.
- **Testi** (R4): revisione editoriale delle pagine correnti; registro
  sotto. Errori tecnici corretti, tra gli altri: riferimenti ai fogli di
  stampa rimossi in v0.17.0 (Package, Installation, Customization, Why
  Cirth, guida Accessibility e testo comune delle 53 guide); submit grigio
  "al primo paint" in Button (il sorgente usa `:user-invalid`); `caption`
  e `figcaption` in Figure (HTML Standard); email con `multiple`; skip
  link con CSS applicativo non applicabile in Screen-reader only;
  `:user-invalid` dopo un tentativo di invio; `cancel` del dialog non
  sempre annullabile (MDN).

### Revisori invocati

| Revisore | Lotti |
| --- | --- |
| `cirth-editorial-reviewer` | E0 (lettura dei tre campioni prima), E1 (campioni prima/dopo), E2 (Start, Text and data, guide), E3 (Forms, Components), E4 (Layout, Utilities, correzioni E2-E3); una seconda istanza: E5 (Patterns, Design and customization, Guides, About, Recipes) |
| `cirth-ux-reviewer` | P0 (piano), L1 (implementazione con schermate dei tre motori) |
| `cirth-a11y-reviewer` | P0 (piano), L1, L2 (correzioni N1-N5) |
| `cirth-css-reviewer` | L1, L2 |

### Rilievi

Risolti: tutti i rilievi di errore tecnico dei lotti editoriali E0-E5
(tra quelli di E5: meccanismo superato dell'anello di focus e rapporti di
contrasto non aggiornati nella guida Accessibility, portata di `.no-cirth`,
"knob" nelle descrizioni e nella tabella di Foundations, motivo di
`isolation` nella ricetta sticky, hover derivato in Themes); UX R1, R2, R3,
R5, R6 e i rilievi 1, 3, 4, 6 di L1; a11y R2-R6 del piano, N1-N5, A, B, C,
E, F di L2; CSS 1-4 di L1 e 1-4 di L2. Alcuni rilievi di sola preferenza
(metafore residue in Presets e Colors, "Use this when" in Empty states)
sono stati valutati e lasciati dove la formula non ostacola la lettura.

Aperti o accettati, con motivo:

| Rilievo | Stato |
| --- | --- |
| Pomello dello switch invisibile in forced colors (a11y R1, emulazione Chromium e Firefox) | Chiuso il 16 novembre nella libreria ([choice presentation and motion](../specs/choice-presentation-and-motion.md)); le note sul limite sono state tolte dalle docs |
| `.actions`, `.badge`, `.group`, `role="search"` e, nei build classless, `role="group"` restano visibili con `hidden` (verificato nei tre motori su `dist/` del branch) | Chiuso il 16 novembre nella libreria ([native hidden state](../specs/native-hidden-state.md)); la nota è stata tolta da Breaks and hidden content |
| Ritorno visibile da una pagina di riferimento all'indice (UX L1-2) | Accettato: la sidebar elenca tutti i gruppi e la voce Reference; un breadcrumb su 45 pagine sarebbe un cambio di struttura fuori da questa rifinitura |
| Etichetta su una demo still a larghezze intermedie (UX L1-5, a11y D) | Accettato: può coprire la riga della richiesta, testo passivo, durante l'hover; Escape la chiude |
| Etichetta con `hover: none` e tastiera fisica (a11y C) | Accettato con test in contesto touch (Chromium, WebKit) |
| Scrollbar che occupano larghezza (UX R4) | Non verificato: nessun motore qui le offre; l'emulazione con `::-webkit-scrollbar` è Invalid |
| Commento superato in `src/theme/_contrast.scss` ("focus rings turn opaque"; i focus ring sono già opachi) | Aperto, nella libreria: non modificato perché il lavoro non tocca gli SCSS; la guida Accessibility non lo ripete più |
| `--cirth-card-border-radius` chiamato "slot" in `src/presets/plain.scss`, ma è un role nel Token reference | Aperto, nella libreria (commento); Why Cirth non usa più quell'esempio per gli slot |

### Registro di copertura editoriale

Stato esaminato: snapshot `e2`…`e5` nella scratchpad della sessione;
pagine in `docs/src/pages/`.

| Gruppo | File | Esito | Revisore |
| --- | --- | --- | --- |
| Landing e indice | `docs/index.md`, `reference/index.md` | Riscritti | UX, a11y, CSS, editoriale E2 |
| Start | `installation/index.md`, `why-cirth.md`, `compatibility.md`, `package.md`, `framework-guides.md` | Modificati | E2, E4 |
| Guide di integrazione | `_includes/guide.njk` (testo comune) | Modificato | E2 |
| Guide di integrazione | 53 pagine `installation/*.md` | Lette a campione (Vite) e scansionate per i termini da correggere; nessuna modifica per pagina; comandi, versioni e prove intatti. Lette per intero il 16 novembre (lotti G1 e G2, sotto) | Principale; parziale, poi editoriale G1 e G2 |
| Text and data | `typography`, `link`, `button`, `table`, `description-list`, `code`, `embedded`, `misc`, `figure` | Modificati | E2, E4 |
| Forms | `index`, `text-inputs`, `select`, `textarea`, `validation`, `checkbox-radio-switch`, `input-color`, `input-date`, `input-file`, `input-range`, `input-search` | Modificati | E1, E3, E4 |
| Components | `accordion`, `badge`, `card`, `dropdown`, `group`, `loading`, `meter`, `modal`, `nav`, `notice`, `popover`, `progress` | Modificati | E1, E3, E4 |
| Layout and composition | `document`, `landmarks`, `container`, `section`, `grid`, `row`, `actions`, `toolbar`, `overflow-auto` | Modificati | E4 |
| Utilities | `sr-only`, `truncate`, `breakout`, `print` | Modificati | E1, E4 |
| Patterns | `index`, `form-errors`, `data-table`, `outcomes` | Modificati | E5 |
| Patterns | `empty-states`, `destructive-action` | Letti, invariati | E5 |
| Design and customization | `customization`, `foundations/*` (6), `colors` (prosa), `tokens` (prosa), `themes`, `presets` | Modificati | E5 |
| Guides | `guides/accessibility`, `guides/existing-css`, `delivery` | Modificati | E5 |
| Project | `about` | Due frasi; licenza invariata | E5 |
| Project | `markup-comparison` | Letto, invariato | Principale |
| Project | `contributions` | Letto per intero; corretta la descrizione superata dell'explorer e una formula; procedura e comandi invariati | Principale |
| Project | `upgrading` | Escluso come documento di rilascio (registro delle migrazioni per versione); letto per intero il 16 novembre (lotto U1, sotto) | |
| Recipes | `recipes/index.njk`, `_data/recipes.js` (testi), `recipes/recipe.njk` (letto) | Modificati | E5 |
| Testo condiviso | `404.njk` | Modificato | Principale |
| Esclusi | homepage `index.md`, Examples e Coming soon, `docs/versions/`, `attributions`, `brand` (termini d'uso), spec, release notes, policy agenti | Invariati per richiesta | |

### Copertura completata il 15-16 novembre (interazione e motion)

Il lavoro di [interaction-and-motion-review](interaction-and-motion-review.md)
ha completato le letture rimaste parziali qui sopra, con
`cirth-editorial-reviewer` in sola lettura e il principale come unico
writer. Ogni lotto è stato letto per intero; le pagine invariate risultano
verificate perché lette.

| Lotto | File | Esito | Rilievi |
| --- | --- | --- | --- |
| G1 | 27 guide (`adonisjs` … `nextjs`), `guide.njk`, `install.njk`, filtro `frameworkGuide` | Invariate, verificate: angular, blazor, elysia, fastapi, flask, go-templates, micronaut. Modificate le altre 20 | Esempi copiabili corretti (htmx, lit, express, nextjs con `className="button"`); Tomcat 10.1 ristretto a Tomcat 11 (fonte: tabella delle versioni Apache); Astro, ASP.NET ed Ember riformulati su fatti verificabili. Aperto: link "Helidon SE Quickstart" a `docs/v4` per una guida su Helidon 27 (nessuna quickstart v27 trovata) |
| G2 | 26 guide (`nuxt` … `zola`) | Invariate, verificate: preact, qwik, rails, slim, vite, zola, yii. Modificate le altre 19 | Stimulus (`aria-expanded`, `open` sul dialog, `aria-busy`); React e Vue (token inline: provato nei tre motori che non ricalcola il riempimento del pulsante, `data-theme="light"`/`"dark"` sì); form attorno ai submit di Phoenix e Yew; WordPress `title-tag`; PostCSS; Spring Boot. Da verificare in un'esecuzione: `spring.web.resources.cache.period`, `title-tag` su WordPress 7.1, la frase di react.dev su Vite |
| U1 | `upgrading.md`, `contributions.md`, `markup-comparison.md`, `404.njk` | Modificati | Due frasi rotte dalla rimozione degli em dash, un frammento nelle tabelle in card, un esempio di contrasto su una tabella rimossa, nome Sass del rosso. Fatti storici delle versioni pubblicate non toccati, salvo il testo di due link a `/themes` |
| E1 | Card, Button, Link, Checkbox radio and switch, Breaks and hidden content, Screen-reader only, Accessibility, Depth and motion, Upgrading (Next release), About, Overview, README, CONTRIBUTING, home | Scritti o modificati in questo lavoro, poi corretti | Sei bloccanti chiusi (bordo che si schiarisce in scuro, `aria-disabled`, frase rotta, card con tabella, `data-theme` senza valore, durata dello switch); consigli applicati. Fonte esterna citata: compatibilità MDN di until-found |
| L3 | Checkbox radio and switch (Switch, Segmented choice, Accessibility, Tokens), Upgrading (Segmented groups, Hidden elements, A card that is a link, Links with `.button`, Segmented choice, Switch), spec della presentazione delle scelte | Modificati, poi riscritti con le soglie definitive (6/6,5rem) e il comportamento nuovo | Applicati i rilievi da correggere: "wraps" diventato "can take two lines", colonna "can be" su telefono, motivo di `.overflow-auto`, limite di otto opzioni, `hidden` sulla label, conseguenza dell'override, contraddizione sul layout in Upgrading, rischio delle etichette lunghe, riga del registro su un'osservazione non coperta dal test (ora riga separata con strumento e motori), migrazione rispetto a 0.17.0. Note applicate: "class-enabled", condizione del movimento ridotto, ripetizione nello switch, "transparent" |
| L4 | Le stesse sezioni dopo la riscrittura (soglie 6/6,5rem, opzioni rese, parole spezzate solo nei gruppi che diventano colonna, opzioni che riempiono il gruppo in `.actions` e `.toolbar`), Card (stati della card-link), le due spec, lo stato dell'audit | Modificati | Applicati: "threshold" definito prima dell'uso, larghezza in riga flex vera solo se c'è spazio, opzioni che non riempiono le altre righe flex, parola e non etichetta che si spezza, conseguenza dell'override in Upgrading, "tonal step" al posto di "shades", forced colors spostato nel paragrafo degli stati della card, riga del registro sul gap distinta per larghezza, Decisions coerenti con il Contract, ripetizione nello stato dell'audit. Aggiunti dalla revisione UX: legend nascosta visivamente in una riga, gruppo che va a capo su telefono |
| L5 | Le stesse sezioni e righe dopo L4 | Modificati | Rilievi L4 chiusi. Corretti: la frase sul telefono (tre opzioni restano una riga alla soglia, da quattro una colonna larga quanto la riga), la cella di tabella che non diventa colonna ma allarga la tabella, l'esclusione di `td.actions` nominata in pagina, Upgrading e audit, "threshold" in Upgrading, la legenda che porta la pista più in basso del pulsante; righe riavvolte |

`brand.md` (termini d'uso), le versioni archiviate e Examples restano
esclusi; in `brand.md` sono cambiati solo i due link di download, da
`role="button"` a `.button`.

### Prove eseguite il 15 novembre

Playwright 1.61 su macOS, Chromium 149.0.7827.55, Firefox 151.0, WebKit
26.5, copia isolata:

- build dei docs e controllo dei link (256 pagine), anche con
  `GITHUB_PAGES=true DOCS_VARIANT=next`; `npm run lint` (compresi
  `check:demo-boundary` e `tsc --noEmit`);
- tutte le suite `docs-*` e `baseline-consistency` nei tre motori, prima
  delle ultime correzioni: 1154 passati, 8 saltati, 3 falliti (lo stesso
  test sulla lunghezza dell'introduzione del catalogo Recipes, poi
  accorciata);
- explorer, navigazione, recipes, boundary e stack dopo le correzioni UX,
  a11y e CSS: 1017 passati, 9 saltati, nessun fallimento;
- stato finale, dopo le correzioni editoriali E5: explorer, navigazione,
  recipes, stack e home 419 passati, 7 saltati, 3 falliti (la ricerca di
  "dark mode" non mostrava più Themes tra i primi otto risultati; la
  pagina ora usa quell'espressione dove spiega i due schemi); navigazione
  ripetuta: 80 passati, 4 saltati. I test saltati sono controlli di markup
  eseguiti solo in Chromium o casi touch non emulati da Firefox;
- geometria della colonna identica tra landing, `/reference/` e pagine di
  riferimento a 1440, 1280, 1279, 1024, 1023, 768, 390, 320 (test);
  testo ingrandito con zoom del browser e con testo predefinito a 32px.

Non eseguite: screen reader, Windows High Contrast reale, zoom reale al
400% (solo viewport 320), touch reale, scrollbar classiche. Le prove
della sezione seguente sono ereditate dal 14 novembre e riguardano lo
stato precedente.

## Stato dell'implementazione (14 novembre 2026)

Eseguito su `docs/documentation-implementation-prompt.md`, nel working
tree condiviso, senza commit. Verifiche in una copia isolata; dettagli,
comandi e browser nella sezione Prove di
[`demo-explorer-design.md`](demo-explorer-design.md).

| ID | Stato | Cosa è stato fatto |
| --- | --- | --- |
| D1 | Implementato, poi superato da R1 | Il 14: sei destinazioni, Start with HTML con lo snippet `docs-start`, `#reference` in cinque gruppi, Before shipping. Dal 15 la landing ha solo titolo, frase e card; vedi Stato della rifinitura. `Docs` porta lì; logo, Get started, Why Cirth e il redirect `/get-started/` invariati. |
| D2 | Implementato | `recipes.js` dichiara `requires` (`cirth` o `application`), verificato contro lo `<style>`/`<script>` dello snippet; catalogo, pagina di ricetta, pattern e note architetturali usano la nuova definizione. Nessuna ricetta esistente riscritta; nessuna ricetta applicativa aggiunta al catalogo. |
| D3 | Implementato | Preset e schema locali per ogni preview, isolati in light DOM con asset generati dal CSS compilato (`scripts/lib/preview-scope.js`); Site appearance, Site preset e Dark site nell'header. Parità misurata nei tre motori. |
| D4 | Confermato, invariato | Examples resta terzo nell'header con la pagina Coming soon; confronto visivo prima/dopo identico salvo la nuova riga del footer. |
| D5 | Implementato | Un solo link Framework guides in Start; le guide restano nell'indice dedicato e nei dati di `nav.js`, con breadcrumb e sezione corrente. |
| D6 | Implementato | Foundations rimanda a Customization per i tipi di token; Type system e Text and headings dichiarano ciascuna la propria responsabilità. |
| D7 | Implementato | Pager limitato al gruppo; Foundations letta in sequenza nel proprio gruppo; le guide tornano all'indice e proseguono verso `/docs/#reference`; nessun pager sulla landing. |
| D8 | Implementato | `aria-current="page"` sulla pagina esatta, `"true"` sulla sezione (Docs, Recipes, Framework guides sulle sue guide). |
| D9 | Implementato | Strumenti sul fondo pagina, cornice sottile su preview e codice, stesso `figure`. |
| D10 | Implementato | Table conserva default, markup, modificatori (nuova sezione Numeric columns) e limiti; flussi di ordinamento, selezione, sticky e data table rinviati al pattern. Anchor conservati. |
| D11 | Implementato | Text and headings, Breaks and hidden content, Dialog, Navigation, Notices; termini di ricerca da front matter (`searchTerms`). |
| D12 | Implementato | `demo-explorer-design.md` con il contratto corrente in testa e la cronologia separata. |

Limiti e punti aperti:

- Verifica con screen reader non eseguita: non disponibile in questa
  sessione. Eseguita solo la lettura dell'albero di accessibilità di
  Chromium (ruoli, nomi e stati dei nuovi controlli).
- Zoom al 400% verificato come viewport di 320 CSS px, non con lo zoom del
  browser.
- Il confronto visivo è un differenziale prima/dopo (template, CSS ed
  explorer riportati allo stato d'inizio sessione, stessi contenuti), non
  la suite visuale: le baseline locali non corrispondono a questo branch e
  non sono state aggiornate.
- Una regola discendente legata allo schema scuro della radice raggiunge
  una preview mostrata in chiaro in un sito scuro (limite della libreria,
  nessuna demo attuale lo usa).
- La ricetta delle intestazioni sticky resta nel pattern Data table; un suo
  ingresso nel catalogo richiederebbe la cattura di una miniatura.

## Valutazione

La documentazione ha contenuti e strumenti utili, ma organizza meglio le
singole pagine di quanto accompagni il lettore tra di esse. Manca un ingresso
interno che risponda a quattro domande: come inizio, dove trovo un elemento,
come personalizzo, come compongo un'interfaccia reale.

La priorità è rendere riconoscibili questi percorsi e il confine tra
comportamento nativo, Cirth e applicazione. Una nuova veste grafica, da sola,
non risolverebbe la confusione.

La direzione editoriale resta quella del progetto: buoni default nativi,
poche primitive di composizione, utility per bisogni frequenti e ricette
per i pattern applicativi. La documentazione deve rendere pratico questo
equilibrio: non presentare ogni bisogno come una nuova classe, ma nemmeno
chiedere CSS ripetitivo per ciò che Cirth copre già, come `.truncate`.

## Metodo e limiti

Esaminati i sorgenti correnti della navigazione, dei layout, dell'explorer,
dell'installazione, di Foundations, Customization, Themes, Presets,
Typography, Table, Patterns e Recipes. Il working tree condiviso contiene
modifiche sopra `b75dec5cc`; i risultati descrivono quei file, non soltanto
il commit. L'inventario ricavato da `nav.js` conta 11 gruppi, 75 pagine
dirette e 53 guide di integrazione annidate.

Le constatazioni strutturali sotto sono riprodotte tramite lettura dei
sorgenti e inventario Node. Gravità, difficoltà percepita e proposte sono
valutazioni progettuali. Non è stato eseguito un test con utenti, né una
nuova suite browser sul sito locale: non sono dichiarati difetti di
accessibilità, contrasto o reflow verificati in questa sessione.

Sono state consultate le reference richieste:

- [Primer Product UI](https://primer.style/product/): ingresso interno con
  introduzione breve e destinazioni per area. Osservati contenuto e pagina
  nel browser. Si riprende il ruolo di orientamento, non la sua tassonomia.
- [Preline Docs](https://preline.co/docs/) e
  [Buttons](https://preline.co/docs/components/buttons.html): riferimento
  per separare strumenti dell'esempio e contenuto. Consultati la pagina
  iniziale nel browser e il contenuto della pagina Buttons, che espone
  Preview, HTML, select e Copy Code. Non sono stati riprodotti tutti i
  comportamenti interattivi dei suoi controlli.

Queste pagine sono riferimenti di progetto, non dipendenze, specifiche
normative o fonti di codice per Cirth.

## Risultati ordinati per priorità

| ID | Priorità | Evidenza attuale | Intervento consigliato |
| --- | --- | --- | --- |
| D1 | Alta | `Docs` apre `/why-cirth`; non esiste una pagina di orientamento interna. `Why Cirth` contiene posizionamento, confronto, tradeoff e FAQ. | Aggiungere `/docs/` e indirizzarvi `Docs`. Conservare `Why Cirth` come lettura per valutare il progetto. |
| D2 | Alta | `recipes.js` considera una ricetta non realizzabile con il solo CSS distribuito una lacuna di Cirth. Il catalogo promette pezzi costruiti con Cirth alone; il pattern sticky contiene invece CSS e JS applicativi completi. | Aggiornare la definizione di ricetta e il catalogo per ammettere composizioni applicative dichiarate, senza farle diventare automaticamente nuove API. |
| D3 | Alta | Tema e preset globali sono nell'header; l'explorer ha già radio locali Auto/Light/Dark, ma nessun preset locale. | Distinguere esplicitamente Site appearance e Preview appearance. Toggle binario e select locali, con isolamento e stato definiti sotto. |
| D4 | Scelta confermata | `Examples` è una delle quattro destinazioni principali e porta a una pagina Coming soon. | Mantenere collegamento, posizione e pagina Coming soon per scelta esplicita del maintainer. Nessun intervento previsto. |
| D5 | Media | L'indice affianca 11 gruppi; le 53 integrazioni sono dentro Start, con ulteriori livelli. Sono già collassabili: non risultano tutte aperte per impostazione predefinita. | Mantenere un solo link Framework guides nel percorso iniziale. Lasciare la scelta dello stack all'indice dedicato; sulla guida mostrare ritorno all'indice e contesto dello stack. |
| D6 | Media | Foundations e Content hanno entrambe una pagina Typography; Foundations e Customization spiegano entrambe i tipi di token. | Conservare la distinzione tra sistema visivo e uso HTML, chiarendo nomi e responsabilità. Ridurre le spiegazioni duplicate e collegare la fonte autorevole. |
| D7 | Media | `readingOrder` concatena le pagine dirette di tutti i gruppi. Le guide annidate sono già escluse dalla catena, ma il riferimento continua da un dominio all'altro come un libro. | Separare percorso iniziale, pagine correlate e adiacenza nel riferimento. Evitare che Next suggerisca un prerequisito inesistente. |
| D8 | Media | Il link principale Docs riceve `aria-current="page"` solo quando l'URL coincide con la sua destinazione; sulle altre pagine manca un'indicazione persistente della sezione. | Mostrare Docs come sezione attiva con stato di posizione appropriato; riservare `aria-current="page"` al link della pagina esatta. |
| D9 | Media | I controlli dell'explorer e la preview condividono un'unica cornice con banda superiore. Con un ulteriore select il gruppo cresce. | Portare gli strumenti fuori dalla cornice visiva dello stage, mantenendo una sola unità semantica e DOM. |
| D10 | Media | La pagina Table comprende reference nativa, varianti, selezione, ordinamento, sticky, scroll e composizione applicativa completa. | Tenere visibili i default e i modificatori documentati; dare ai pattern applicativi una sintesi e un collegamento al flusso completo. |
| D11 | Bassa | Etichette come Misc non anticipano il contenuto; Messages e Nav richiedono conoscenza della tassonomia corrente. | Usare etichette leggibili e ricercabili. Specificare gli elementi nella pagina e nei metadati di ricerca. |
| D12 | Bassa | `demo-explorer-design.md` conserva proposta originaria, stato precedente e differenze implementate nello stesso documento. | All'implementazione, rendere il contratto corrente la prima sezione e mantenere la cronologia identificata come tale. Questo audit non riscrive la storia come comportamento già implementato. |

### Fonti locali dei risultati

- D1, D4, D5, D7: [`nav.js`](src/_data/nav.js),
  [`Why Cirth`](src/pages/why-cirth.md),
  [`Examples`](src/pages/examples.njk),
  [`Framework guides`](src/pages/framework-guides.md).
- D2: `recipes.js` (rimosso il 1° dicembre 2026 con il catalogo),
  [`catalogo Recipes`](src/pages/recipes/index.njk),
  [`pattern Data table`](src/pages/patterns/data-table.md),
  [`ricetta sticky`](src/content/demos/pattern-sticky-table.html).
- D3, D8: [`header`](src/_includes/site-header.njk),
  [`base`](src/_includes/base.njk),
  [`buildDemo`](eleventy.config.js), [`explorer.js`](public/explorer.js).
- D6: [`Foundations`](src/pages/foundations/index.md),
  [`Type system`](src/pages/foundations/typography.md),
  [`Typography HTML`](src/pages/content/typography.md),
  [`Customization`](src/pages/customization.md).
- D9, D10, D11, D12: [`CSS del sito`](src/styles/style.css),
  [`Table`](src/pages/content/table.md), [`nav.js`](src/_data/nav.js),
  [`nota explorer`](demo-explorer-design.md).

## Pagina iniziale interna proposta

### Destinazione e struttura

URL nuovo: **`/docs/`**. Titolo: **Documentation**. Usa la stessa cornice
delle docs, con sidebar presente e Overview attivo. Non è una seconda
homepage promozionale. Il logo continua a portare a `/`; `Docs` porta a
`/docs/`; `Get started` continua a portare all'installazione.

Non riutilizzare `/get-started/`, che oggi è un redirect all'installazione.
Non spostare tutte le pagine sotto un nuovo prefisso `/docs/`: questa
proposta aggiunge un ingresso, non una migrazione di URL.

La pagina usa una colonna centrale più ampia della prosa per le destinazioni,
senza rail destro On this page: non deve apparire un secondo indice di
navigazione accanto alle card. Il resto delle pagine mantiene il TOC.

Contenuti proposti, in inglese come il sito:

> **Documentation**
>
> Build with semantic HTML, compose with a few primitives, and adapt Cirth
> through its tokens. Start with the defaults, then add what your interface
> needs.

| Destinazione | Testo breve proposto | Link |
| --- | --- | --- |
| Get started | Load Cirth and check your first page. | `/installation/` |
| Find a building block | Browse native elements, composition primitives and utilities. | `#reference` |
| Understand the visual system | Explore colour, typography, spacing, borders and motion. | `/foundations/` |
| Customize Cirth | Change tokens, choose a preset and control colour schemes. | `/customization/` |
| Build an application flow | Handle forms, table queries, outcomes and empty states. | `/patterns/` |
| Use a recipe | Copy a complete composition and see what your application owns. | `/recipes/` |

Sei destinazioni in due colonne su desktop e una su mobile. Tre colonne
solo se la larghezza reale della colonna centrale mantiene leggibili titoli
e descrizioni. Ogni destinazione è un solo link con titolo descrittivo,
focus evidente e nessun controllo annidato. Non servono illustrazioni
decorative grandi, statistiche di marketing o nuove classi pubbliche.

Sotto le destinazioni:

1. **Start with HTML.** Un esempio breve rende visibile il modello:
   `article`, `header`, testo e un solo `button`, senza layout d'azioni
   superflui. Riutilizzare uno snippet canonico tramite explorer invece
   di duplicare il markup in un secondo elenco di codice.
2. **Find a building block** (`id="reference"`). Cinque gruppi di link
   mirati: Text and data (Typography, Links, Tables); Forms (Text inputs,
   Select, Validation); Components (Card, Dialog, Popover); Layout and
   composition (Container, Grid, Row, Actions, Group); Utilities
   (Screen-reader only, Truncate, Breakout, Print). Gli URL restano quelli
   esistenti. Non replicare l'intero albero delle 75 pagine.
3. **Before shipping.** Link a Compatibility, Accessibility, Package and
   builds, Upgrading. Link secondari a Why Cirth e Framework guides.

La pagina deve dare una direzione utile già nel primo schermo, senza
obbligare a leggere una presentazione lunga prima di scegliere un percorso.

### Navigazione proposta

Nella prima fase: `Docs`, `Recipes`, `Examples`, `Source` nell'header.
`Examples` mantiene posizione e pagina Coming soon attuali. Il footer
aggiunge Documentation overview e conserva il collegamento diretto
all'installazione.

Per la sidebar propongo questo ordinamento, mantenendo gli URL esistenti:

| Gruppo | Contenuto e cambiamento |
| --- | --- |
| Start | Overview, Installation, Why Cirth, Compatibility, Package and builds, Framework guides. Nessun albero di 53 stack. |
| Text and data | L'attuale Content. Typography diventa Text and headings; Misc diventa Other text elements. Verificare l'etichetta finale contro gli elementi effettivamente documentati. |
| Forms | Le pagine attuali. Il riferimento resta separato dal pattern Form errors. |
| Components | Le pagine attuali, con Dialog come etichetta di Modal e Navigation per Nav. Group passa nella composizione. Nessun cambio di URL implicito. |
| Layout and composition | Le pagine Layout attuali e Group. Prima struttura nativa e contenitori, poi Grid, Row, Actions, Group, Toolbar e Overflow auto. |
| Utilities | Le quattro pagine attuali. Restano una parte legittima e limitata della libreria. |
| Patterns | I flussi attuali, con link alle ricette utilizzate. |
| Design and customization | Customization, Foundations con le cinque pagine annidate, Token reference, Colour schemes and themes, Presets. |
| Guides | Accessibility and user preferences, Existing CSS, Delivery and deployment. |
| Project | Upgrading e le altre pagine di progetto attuali. |

Non aggiungere un ulteriore livello collassabile Reference sopra tutti i
componenti: darebbe un'etichetta in più da aprire senza aiutare la ricerca.
Le pagine Foundations rimangono distinte perché descrivono il sistema
visivo; la loro Typography può chiamarsi Type system nell'indice.

Il pager del riferimento propone solo vicini nello stesso gruppo. Alle
guide si offrono ritorno all'indice e passi successivi pertinenti. Alla
landing si offrono le sei destinazioni; non serve un precedente/seguente
automatico attraverso tutto il sito. La modifica richiede di aggiornare
`nav.js` e i test, non di scollegare i pager a mano nei singoli template.

## Responsabilità editoriali delle pagine

| Tipo di pagina | Domanda a cui risponde | Cosa deve contenere |
| --- | --- | --- |
| Installation | Come carico Cirth? | Percorso breve, risultato atteso, verifica e problemi comuni. Le spiegazioni di CDN, manifest e HTML head diventano approfondimenti, non passaggi obbligati. |
| Native/component reference | Cosa ottengo con questo HTML? | Esempio minimo, HTML richiesto, default, stati/modificatori, responsabilità browser/Cirth/app, limiti e link mirati. |
| Composition/utility | Quando serve questa classe? | Bisogno generale, esempio minimo, differenza dalle primitive vicine. Nessuna promessa di coprire ogni layout applicativo. |
| Foundations | Quale decisione visiva sto osservando? | Campione, ruolo, valore e token; rimando a Customization per il meccanismo completo di override. |
| Customization | Come cambio quella decisione? | Input, derivazioni, cascade, scope e pochi esempi. Token reference possiede l'elenco completo. |
| Pattern | Come funziona un'attività? | Stati, errori, richieste, focus e responsabilità. Link alle parti della reference e alle ricette complete. |
| Recipe | Quale composizione posso riutilizzare? | Codice completo, dipendenze interne, CSS/JS applicativi dichiarati quando necessari e limiti del comportamento. |

Per Table: mantenere anatomia, caption, presentazione, `.striped`,
`.compact`, `.sort`, `.selection`, `.numeric`, controlli nativi e tabella in
card. Ordinamento e selezione richiedono il markup della reference e un
rinvio al pattern per dati, selezione globale e richieste. Sticky e data
table completa hanno un riepilogo e un link al pattern applicativo; non
devono trasformarsi in altre API della tabella.

La definizione di Recipe deve ammettere due casi chiaramente descritti:
composizioni con il solo Cirth e composizioni con codice applicativo.
L'etichetta dichiara i requisiti, non inventa due nuovi framework. Una
ricetta applicativa non giustifica da sola una classe in core. Viceversa,
non eliminare una utility utile per poter dire che tutto è una ricetta.

Il confine delle demo resta vincolante: CSS del sito che abbellisce di
nascosto il campione è vietato; CSS applicativo presente nella ricetta,
visibile nel codice e copiato insieme al markup, è un contratto diverso e
legittimo. Adeguare controlli e catalogo solo per questo confine esplicito.

## Preview: proposta consigliata

### Posizione dei controlli

**Fuori dalla cornice visiva dell'anteprima, dentro lo stesso explorer.**
Non spostare i controlli nel flusso della pagina o nell'header globale.
L'esempio deve essere riconoscibile senza scambiare i comandi dei docs per
una toolbar del componente mostrato.

Schema indicativo:

```text
Titolo e spiegazione dell'esempio

[Preview | Code]       Preset [Default v]   Light [toggle] Dark   [Copy]
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│                Stage con l'esempio vero e proprio                │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
Nota sul comportamento applicativo, quando necessaria
```

La toolbar ha fondo della pagina e nessuna banda da card. Lo stage o il
codice hanno la propria cornice sottile. Il `figure` continua a raggruppare
strumenti, preview, sorgente e didascalia; la separazione è visiva e non
richiede di spezzare il DOM o aggiungere una `.toolbar` pubblica.

A 320px i controlli vanno a capo nell'ordine del DOM: Preview/Code,
Preset, toggle e Copy, con etichette che possono andare a capo. Nessuno scroll
orizzontale dei controlli, troncamento del nome selezionato imposto o
versione con sole icone. L'ordine di tabulazione segue quello visivo.
Dimensionare i controlli sui default utilizzabili, senza rimpicciolirli
per far entrare tutto in una riga.

### Contratto dei controlli

| Controllo | Comportamento proposto |
| --- | --- |
| Preview / Code | Radio nativi come ora; funzionano anche senza JS. Cambia la visibilità, senza ricreare il DOM dell'esempio. |
| Light / Dark | Checkbox nativa con `role="switch"`, nome stabile Dark preview e stato checked = dark. Entrambe le etichette visibili. Due stati, senza Auto. |
| Preset | `select` nativa con nome Preview preset. Default e preset ricavati dal registro sorgente: oggi Plain, Material, Metro. Nessun menu custom. |
| Copy | Copia esattamente il sorgente mostrato, comprensivo del codice applicativo della ricetta. Annuncia successo/fallimento con il meccanismo esistente. |

All'inizializzazione, il toggle mostra lo schema effettivo del sito e il
preset mostra **Default**. Con JS, ogni preview possiede quindi il proprio
schema esplicito e il proprio preset. Dopo l'inizializzazione, modificare
Site appearance non modifica le preview già inizializzate. Le scelte locali
non cambiano altre demo, header, radice o storage. Non introdurre un Auto
nascosto dietro un toggle apparentemente binario.

In Code il preset e il toggle restano al loro posto, disabilitati perché
agiscono sull'anteprima. Tornando a Preview si ritrovano scelte, input,
selezioni e stato precedente. Le scelte locali non sono memorizzate tra
pagine; il ritorno tramite cronologia ripristina controlli e resa in modo
coerente. Prima del JS e senza JS, l'esempio resta visibile nel contesto
globale e i controlli locali non operativi sono nascosti.

Il tema globale resta disponibile per leggere il sito. Il preset globale
continua a servire l'ispezione delle Foundations e dei token: raccogliere
questi controlli sotto l'etichetta **Site appearance**, con nomi Site preset
e Dark site. Il preset non è soltanto un colore: cambia anche tipo, spazi,
raggi o movimento. Correggere quindi il nome attuale Color preset.

I controlli locali sono un enhancement del sito, non una funzionalità o una
nuova famiglia di classi distribuita da Cirth. Le miniature statiche del
catalogo Recipes restano immagini dichiarate del default, senza dropdown
che prometta di modificarle. Il selettore opera sulle demo vive delle
pagine di dettaglio.

### Codice copiato e dipendenze di presentazione

Cambiare preset non modifica il markup copiato. Accanto agli strumenti
mostrare, quando il preset non è Default, una nota breve con il foglio
necessario e il link a Presets. Se la preview forza Dark, spiegare che la
pagina ospite deve scegliere lo stesso schema per ottenere quell'aspetto.
Non inserire silenziosamente import, wrapper o attributi nel codice copiato.

La distinzione vale anche per le ricette: eventuali CSS e JS applicativi
fanno parte del sorgente; i controlli e il CSS dell'explorer ne restano fuori.

## Isolamento dei preset: lavoro tecnico necessario

Oggi `buildDemo` renderizza in light DOM. `explorer.js` può impostare
`data-theme` su una preview, ma i preset pubblici dichiarano token su
`:root`, `:host`, `.cirth` e, per le derivazioni, sulle radici di schema.
Inserire un loro normale `link` per ogni demo cambierebbe il sito e le
altre demo. Aggiungere solo `data-preset` non produce isolamento.

Proposta tecnica preferita: mantenere il light DOM e generare asset dei
docs delimitati per preview a partire dalle dichiarazioni reali del
default e dei preset. **La fattibilità e la parità devono essere provate
prima di fissare l'implementazione.** Non è sufficiente copiare l'accento.

Il prototipo deve dimostrare tutti questi punti:

1. Ogni stage ristabilisce il default completo, anche quando il sito usa
   Metro o Material. Da questo baseline si applica il preset locale.
2. Si riutilizzano i sorgenti o il CSS compilato della libreria con una
   trasformazione strutturale dei selettori e delle regole, senza duplicare
   a mano mappe di token o usare sostituzioni regex fragili.
3. Restano corretti cascade layer, derivazioni, elementi con un proprio
   `data-theme`, `prefers-contrast`, riduzione del movimento e stampa.
4. Ritornare a Default o passare Material → Plain rimuove tutte le
   differenze precedenti, comprese quelle che Plain non ridefinisce.
5. Le proprietà ereditate ordinarie, come font e line-height, e i token
   derivati sono coerenti con una pagina autonoma nello stesso preset.
6. Dialog e popover conservano preset e schema quando entrano nel top layer;
   `::backdrop` viene verificato separatamente, senza presumere che erediti
   come un discendente normale.
7. Un cambio rapido di preset non applica una risposta caricata in ritardo.
   Un caricamento fallito mantiene lo stato precedente e viene annunciato.
8. La scelta non ricrea lo snippet né riesegue gli script applicativi.
   Gli asset sono condivisi/cacheabili, non un build completo per istanza.
9. L'inizializzazione non mostra un preset diverso da quello dichiarato
   dal select: baseline locale e stato pronto sono coordinati, senza flash
   visibili o spostamenti causati dal caricamento dei controlli.

Fonti: [`build-docs.js`](../scripts/build-docs.js),
[`selectors`](../src/helpers/_selectors.scss),
`src/presets/plain.scss` (preset Plain, rimosso il 2026-12-20),
[`preset Material`](../src/presets/material.scss).

Se il prototipo non raggiunge la parità, registrare quali casi falliscono
e rivalutare un documento isolato per preview. Un iframe isolerebbe i fogli,
ma cambierebbe altezza, focus, ricerca, stampa, top layer e comportamento
dei link: è una decisione architetturale, non un dettaglio del select.
Il contratto attuale esclude iframe e shadow DOM; va aggiornato
esplicitamente se si sceglie quella strada. Non cambiare i selettori del
pacchetto soltanto per facilitare il runtime dei docs.

## Piano di implementazione proposto

### 1. Orientamento e contratto editoriale

- Aggiungere `/docs/`, i suoi contenuti e un'opzione di layout senza TOC
  destro, riusando shell e navigazione esistenti.
- Aggiornare destinazione Docs, stato della sezione, footer e Start.
  Conservare redirect, URL, frammenti e prefissi delle linee versionate.
- Conservare Examples nella navigazione primaria e la sua pagina Coming
  soon, come richiesto dal maintainer.
- Correggere la definizione di Recipe e la promessa del catalogo.
  Non riscrivere automaticamente tutte le ricette o gli esempi esistenti.

### 2. Struttura e leggibilità

- Applicare ordine e nomi proposti alla sidebar, con un solo proprietario
  in `nav.js`. Evitare configurazioni duplicate per desktop e mobile.
- Ridurre il percorso di installazione ai passaggi necessari; mantenere
  gli approfondimenti accessibili e gli anchor già linkati.
- Consolidare proprietà editoriali di Foundations, Customization e token;
  rendere più leggibile Table con rinvii ai flussi applicativi.
- Aggiornare il pager per contesto e i sinonimi di ricerca rilevanti:
  modal/dialog, nav/navigation, theme/colour scheme, preset.

### 3. Explorer

- Provare per primo l'isolamento locale con un campo, una card, un dialog
  e una tabella, su pagina con preset globale diverso.
- Solo dopo parità dimostrata: toolbar esterna, toggle, select, nota sui
  requisiti di presentazione e gestione degli stati di caricamento.
- Aggiornare la nota dell'explorer, il file map e la sola parte pertinente
  dell'architettura per descrivere il comportamento realizzato.

### Verifiche di accettazione

Non eseguite in questo audit; richieste per la futura implementazione.

- Build dei docs e controllo dei link, anche con prefisso `/cirth/next/`.
  Tutte le destinazioni della landing esistono; nessuna migrazione degli
  URL storici o modifica degli archivi.
- Navigazione desktop/mobile, pagina corrente, breadcrumb, pager, ricerca,
  apertura delle categorie e funzionamento senza JS. Aggiornare
  `tests/docs-navigation.spec.js` e i controlli di output pertinenti.
- Explorer nei tre motori: tastiera, nomi e ID unici, checked coerente,
  copia esatta, campi conservati, cronologia, stampa, caricamenti falliti.
  Estendere `tests/docs-explorer.spec.js` e `tests/docs-boundary.spec.js`.
- Matrice di parità per ogni preset e schema locale, con preset del sito
  differente. Misurare token e stili usati, oltre all'aspetto: testo,
  canvas, controlli, focus, selezione, angoli, spazi, dialog/backdrop.
- Reflow a 320 e 390px, testo al 200%, zoom al 400%, colori forzati e
  contrasto aumentato; verifica manuale con screen reader sui nuovi nomi
  e stati. Nessuna sovrapposizione delle etichette o focus nascosto.
- Il controllo del confine delle demo continua a impedire che CSS dei docs
  simuli funzionalità della libreria; le eccezioni applicative sono
  esplicite e il sorgente completo resta visibile/copiabile.
- Confronto visivo delle pagine effettivamente cambiate. Non aggiornare o
  pubblicare baseline senza richiesta specifica.

Questa proposta riguarda il sito e la sua documentazione. Non richiede una
spec di prodotto in `specs/` finché non cambia il pacchetto distribuito.
Se l'implementazione propone un cambiamento osservabile nel CSS pubblicato,
si applica invece la normale regola della spec preventiva.
