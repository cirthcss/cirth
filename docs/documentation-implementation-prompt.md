# Prompt per il riordino della documentazione

Questo prompt descrive l'intervento già eseguito. Per la revisione richiesta
successivamente usare [`documentation-refinement-prompt.md`](documentation-refinement-prompt.md):
aggiorna landing, geometria, controlli ed editing dei testi. Non ripristinare
le indicazioni superate di questo documento.

Implementa il riordino delle docs e il nuovo explorer descritto in
`docs/documentation-review.md`. Porta a termine implementazione,
aggiornamenti editoriali e verifiche. Il risultato deve essere concreto e
reviewabile nel working tree, senza commit, push o pubblicazioni.

## Leggi prima

- `AGENTS.md` e `docs/AGENTS.md`.
- `docs/documentation-review.md`, compresa la correzione su Examples.
- `docs/demo-explorer-design.md`: distingue progetto precedente,
  implementazione corrente e proposta nuova.
- Le sole sezioni pertinenti di `docs/ai-context/file-map.md` e
  `docs/ai-context/architecture.md`, verificandole contro i sorgenti.
- Le istruzioni di verifica in `.github/CONTRIBUTING.md` e
  `docs/src/pages/contributions.md`.

L'audit è una proposta basata sui sorgenti esaminati, non una suite browser
già passata. Ricontrolla lo stato corrente prima di intervenire.

## Vincoli

1. **Examples resta nella navigazione principale, nella posizione attuale,
   con la sua pagina Coming soon. Non rimuoverlo, nasconderlo, rinominarlo
   o completare l'applicazione dimostrativa in questo task.** D4 è una
   scelta confermata, non un problema da correggere.
2. La direzione del prodotto è: buoni default nativi, poche primitive di
   composizione, utility utili per bisogni frequenti, ricette per pattern
   applicativi. Non aggiungere classi o token pubblici per costruire le docs.
   Non sostituire utility come `.truncate` con CSS ripetitivo nelle ricette.
3. Lavora su sito, contenuti, tooling dei docs e relativi test. Conserva il
   comportamento del CSS distribuito. Non modificare `src/**/*.scss` per
   aggirare difficoltà nell'isolamento delle preview.
4. Il working tree è condiviso e contiene lavoro di altre sessioni.
   Ispeziona le modifiche e i processi prima di operare; non fare reset,
   pulizie, riavvii o terminazioni che interferiscano con altri lavori.
   Per build o verifiche in conflitto usa una copia isolata dello stato
   corrente, incluse le modifiche non committate necessarie.
5. Non modificare archivi `docs/versions/`, artefatti generati a mano,
   baseline, pin delle baseline, versioni di rilascio o budget dei controlli.
   Non indebolire verifiche per ottenere un passaggio verde.
6. Contenuti pubblici in inglese, nello stile del sito. Niente em dash per
   collegare proposizioni. Le reference esterne citate nell'audit servono
   a capire il progetto; non importarne codice, componenti o dipendenze.

## 1. Ingresso e navigazione

- Crea `/docs/` come pagina iniziale interna, usando la shell della
  documentazione, sidebar presente e Overview attivo. Non è una seconda
  homepage promozionale e non richiede lo spostamento degli altri URL.
- Segui contenuti e sei destinazioni dell'audit: Get started, Find a
  building block, Understand the visual system, Customize Cirth, Build an
  application flow, Use a recipe. Aggiungi esempio HTML minimo, scorciatoie
  raggruppate al riferimento e Before shipping. Riusa uno snippet canonico
  per avere la stessa sorgente in anteprima e codice.
- Non mostrare il TOC destro sulla landing. Mantienilo sulle pagine di
  riferimento. Le destinazioni devono essere leggibili anche su mobile,
  con un solo link per card e nessun controllo interattivo annidato.
- `Docs` porta a `/docs/`; logo, Get started, Why Cirth e redirect
  `/get-started/` conservano le destinazioni previste nell'audit.
- Mantieni nell'header `Docs`, `Recipes`, `Examples`, `Source`. Aggiorna
  footer, breadcrumb e indicazione della sezione Docs, distinguendo pagina
  corrente e sezione corrente con semantica appropriata.
- Applica ordine e nomi della sidebar proposti nell'audit. Lascia un solo
  link Framework guides nel percorso iniziale, preservando tutte le guide
  e il loro indice. Non replicare l'albero in configurazioni diverse per
  desktop, mobile e pager: `nav.js` resta il proprietario della navigazione.
- Il pager del riferimento resta nel proprio gruppo; le guide ritornano
  all'indice e offrono passi pertinenti. La landing non inizia una catena
  automatica attraverso tutte le pagine.
- Conserva URL, anchor esistenti e comportamento con prefissi delle linee
  versionate, incluso `/cirth/next/`. Aggiorna ricerca e sinonimi rilevanti.

## 2. Contratto editoriale

- Rendi il quickstart breve e operativo. Conserva approfondimenti,
  informazioni tecniche e anchor senza obbligare a leggerli prima di
  completare l'installazione.
- Chiarisci il ruolo di Foundations, Customization e Token reference,
  eliminando duplicazioni di spiegazione. Distingui Type system dall'uso
  HTML di Text and headings senza fondere contenuti con responsabilità
  diverse.
- Alleggerisci Table mantenendo default, markup, modificatori e limiti
  della libreria; rimanda al pattern per flussi di ordinamento, selezione,
  sticky e data table completa. Conserva le informazioni utili e gli
  anchor raggiungibili, senza promettere API non distribuite.
- Aggiorna la definizione di Recipe nel catalogo, nei dati e nelle note
  architetturali pertinenti: CSS o JS applicativi espliciti non sono
  automaticamente lacune da risolvere aggiungendo classi a Cirth.
- Dichiara i requisiti delle ricette: solo Cirth oppure anche codice
  applicativo. Quest'ultimo deve essere completo, visibile e copiabile.
  Il CSS dei docs non deve simulare funzionalità assenti dalla libreria.
  Mantieni i controlli del confine delle demo adattando solo il necessario
  a questa distinzione, senza introdurre eccezioni generiche.

## 3. Explorer: dimostra prima l'isolamento

Prima di migrare tutte le preview, realizza un prototipo con campo, card,
tabella e dialog. Confrontalo con una pagina autonoma costruita con il CSS
reale della libreria, nello stesso preset e schema.

Preferisci il light DOM con asset dei docs generati dai sorgenti o dal CSS
compilato, delimitati per preview tramite trasformazioni strutturali.
Non mantenere a mano un secondo elenco di token e non usare regex fragili.
Non caricare i normali preset globali come se fossero locali.

Dimostra che il default locale viene ristabilito anche sotto un sito in
Metro o Material; che ogni passaggio tra preset rimuove le differenze
precedenti; che funzionano derivazioni, proprietà ereditate, temi annidati,
contrasto aumentato, movimento ridotto, dialog, popover e backdrop.
Controlla anche top layer e stampa.

Non distribuire un dropdown che cambi soltanto l'accento o produca un
ibrido tra preset. Se il light DOM non consente la parità, registra le
evidenze e valuta un documento isolato con tutti i costi indicati
nell'audit. Un cambio architetturale deve aggiornare il contratto
dell'explorer e mantenere i requisiti; non basta rendere verde un test.
Continua nel frattempo il lavoro indipendente sul riordino delle docs.

## 4. Explorer: interfaccia e stato

Una volta dimostrata la parità:

- Sposta gli strumenti fuori dalla cornice visiva dello stage, mantenendo
  toolbar, preview, codice e didascalia nello stesso explorer. Fondo pagina
  per la toolbar; cornice sottile per preview/codice. Usa solo classi del
  sito per questa struttura, senza alterare i componenti del campione.
- Mantieni Preview/Code con radio nativi e funzionamento senza JS.
- Sostituisci Auto/Light/Dark con un toggle binario: checkbox nativa con
  `role="switch"`, nome stabile Dark preview, checked per dark ed etichette
  Light/Dark visibili.
- Aggiungi select nativa Preview preset: Default più i preset ricavati dal
  registro sorgente. Nessun menu custom o lista duplicata manualmente.
- Inizializza lo schema dal sito e il preset a Default. Da quel momento
  ogni demo è indipendente: niente modifiche a radice, storage, altre demo
  o stato dell'header. Non introdurre un Auto nascosto.
- Mantieni i controlli di aspetto nella vista Code ma disabilitali; il
  ritorno alla preview conserva valori dei campi e stato. Non ricreare il
  DOM dello snippet o rieseguire gli script a ogni cambio di preset.
- Gestisci cronologia, caricamenti falliti, cambi rapidi e risposte fuori
  ordine. Mantieni stato precedente e annuncia gli errori. Coordina primo
  paint e stato dei controlli senza flash del preset errato o salti visibili.
- Copy copia esattamente il sorgente mostrato. Preset e schema non devono
  aggiungere codice nascosto al contenuto copiato: comunica separatamente
  i requisiti per riprodurre la presentazione selezionata.
- Distingui Site appearance dai controlli locali, mantenendo il preset
  globale utile a Foundations/token. Correggi il nome Color preset, che
  descrive solo una parte dei suoi effetti.
- Senza JS restano preview e cambio Preview/Code; i controlli locali non
  operativi sono nascosti. Le miniature statiche del catalogo non ricevono
  controlli che promettano di cambiarne il preset.
- A 320px fai andare a capo i controlli nell'ordine del DOM, con etichette
  leggibili e focus evidente. Non ridurre eccessivamente i target o
  introdurre scroll orizzontale per far entrare la toolbar.

## 5. Verifica e consegna

Esegui i controlli prescritti dal repository e quelli pertinenti alla
modifica. Evita suite lunghe sul working tree condiviso se entrano in
conflitto con altre sessioni. Copri almeno:

- Build dei docs e link, destinazioni della landing, URL e anchor
  conservati, prefisso `/cirth/next/`, Examples ancora visibile e invariato.
- Navigazione desktop/mobile, sezione/pagina corrente, breadcrumb, pager,
  ricerca e funzionamento senza JS.
- Explorer in Chromium, Firefox e WebKit: nomi, ID, tastiera, copia,
  persistenza dei campi, cronologia, stampa ed errori di caricamento.
- Parità di tutti i preset locali nei due schemi, con preset globale
  differente. Misura token e stili effettivi oltre a guardare le immagini.
- Reflow a 320/390px, testo al 200%, zoom al 400%, colori forzati,
  contrasto aumentato e verifica dei nuovi controlli con screen reader.
- Confine delle demo e confronto visivo delle pagine cambiate, senza
  aggiornare o pubblicare baseline.

Aggiorna i test esistenti pertinenti, inclusi docs-navigation,
docs-explorer e docs-boundary. Non eliminare controlli utili perché
l'implementazione li fa fallire. Distingui regressioni introdotte,
aspettative superate dal nuovo contratto e problemi già presenti.

Aggiorna `docs/demo-explorer-design.md` mettendo per primo il contratto
effettivamente implementato e separando la cronologia. Aggiorna solo le
voci pertinenti del contesto architetturale e lo stato dei punti dell'audit.
Non dichiarare verificata una prova non eseguita: riporta comando, esito,
artifact e browser/versioni quando applicabili. Se una verifica manuale
non è disponibile, dichiarala non eseguita e spiega il limite residuo.

Consegna un riepilogo con pagine e comportamenti cambiati, scelta tecnica
per l'isolamento, verifiche eseguite, limiti e punti aperti. Riporta
esplicitamente che Examples è stato mantenuto. Non fermarti al prototipo o
alla proposta quando puoi completare il lavoro; segnala eventuali blocchi
concreti senza nascondere funzionalità incomplete dietro controlli attivi.
