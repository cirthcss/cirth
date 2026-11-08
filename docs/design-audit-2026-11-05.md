# Audit UX/UI e direzione estetica di Cirth

5 novembre 2026. Revisione euristica della libreria e della documentazione,
con ricerca di reference su fonti ufficiali. Questo documento propone
priorità e criteri di progetto; non modifica componenti o default pubblici.

**Valutazione complessiva**

Cirth ha fondamenta più mature di quanto riesca a comunicare attraverso le
sue composizioni. I singoli controlli hanno un linguaggio coerente; la
qualità diventa meno prevedibile quando si combinano card, griglie, fasce,
metadati e azioni. La documentazione spiega accuratamente molti dettagli,
ma in alcuni punti il risultato mostrato e quello copiabile divergono.
Questa incoerenza colpisce direttamente la promessa di ottenere una UI
finita attraverso HTML semplice.

La priorità è rendere affidabili le composizioni comuni. Il carattere può
emergere da proporzioni, ritmo, allineamenti e uso disciplinato dei colori
esistenti. La palette attuale offre già una firma riconoscibile. Il sito
può esprimere maggiormente l'identità di Cirth; la libreria deve restare una
base adattabile al prodotto che la usa.

**Metodo, artefatto e limiti**

- Base Git: `171ac1052420ce7dce08a63606f3aea65d644f13`, branch
  `docs/recipes-page`, versione dichiarata `@cirthcss/cirth` 0.17.0, con le
  modifiche locali presenti al momento dell'audit. Non è una valutazione
  del solo pacchetto pubblicato.
- `dist/cirth.min.css`: SHA-256
  `a8d268b655bbc6db22f3e18b6597956744ad9e05d56c1545baa65e1d3fb790bc`.
- Chromium 149.0.7827.55, viewport 1440, 390 e 320px, altezza 900px,
  light/dark, reduced motion. La copia di lavoro usata per acquisire le
  pagine coincide con i 294 file sorgente confrontati; nessuna differenza.
- Nove percorsi: home, Card, Forms, Text inputs, Typography, Table, Recipes,
  Installation ed Examples. 54 acquisizioni di pagina, sei della fixture
  con il solo CSS compilato, otto dei quattro specimen Default, Plain,
  Material e Metro a 1440px in light/dark. Tre ulteriori immagini del focus.
- Le 60 misurazioni di pagina e fixture non rilevano overflow orizzontale
  del documento. Questo risultato non certifica la qualità della lettura:
  un identificatore spezzato può restare formalmente dentro il viewport.
- L'ispezione visuale è rappresentativa, concentrata su primo contenuto,
  composizioni, campi, tabelle e navigazione visibile. Non equivale alla
  revisione di ogni componente, stato o schermata del framework.
- Non sono stati svolti test con utenti, misurazioni di conversione o un
  nuovo audit WCAG completo. Le riproduzioni di questa revisione sono su
  Chromium; non vengono estese implicitamente a Firefox, WebKit o device
  fisici. I controlli precedenti restano prove dei rispettivi artefatti.
- Le reference esterne sono state consultate attraverso documentazione ed
  esempi ufficiali. Il browser interattivo non era disponibile: non è stata
  svolta una verifica visuale o responsive autonoma dei loro siti.

Indice delle prove e istruzioni di riproduzione:
`/private/tmp/cirth-ux-audit-2026-11-05/README.md`.
Le acquisizioni sono artefatti locali temporanei, non baseline pubblicate.
Non esistono più: `/private/tmp` è stato svuotato dal riavvio della
macchina del 6 novembre 2026. I percorsi restano come riferimento storico.

**Cosa preservare**

1. La relazione diretta fra HTML e risultato, le classi pubbliche limitate
   ai casi necessari e la possibilità di verificare tutto fuori dal sito.
2. I ruoli di tipografia, superficie e spaziatura già esistenti. Il sistema
   non parte da zero e non richiede una seconda API parallela.
3. La leggibilità dei controlli: nelle fixture, testo 16px, label 14px,
   pulsanti alti 44px. Read-only tratteggiato, stato disabilitato e messaggio
   d'errore hanno segnali distinti. Il focus osservato è ben riconoscibile.
4. La nuova gerarchia editoriale: nei riferimenti a 1440px il titolo è
   44px, l'h2 24px, il lead 18px e la misura 704px. Il titolo passa a 32px
   sui viewport stretti. Questa distinzione fra sito e UI applicativa è utile.
5. I preset come dimostrazione della trasferibilità del sistema. Gli
   specimen dello stesso workflow mantengono una struttura riconoscibile
   pur cambiando accento, geometria e trattamento tipografico.

**Priorità**

P1 indica un problema che compromette la promessa principale o la fiducia
nel prodotto. P2 indica un limite importante di leggibilità, composizione
o orientamento. P3 indica un'ipotesi da validare. Non sono punteggi di
usabilità misurati.

| ID | Priorità | Responsabilità | Rilievo |
| --- | --- | --- | --- |
| A1 | P1 | Libreria e contratto di composizione | Card allungate dalla griglia con footer sospeso e vuoti interni |
| A2 | P1 | Documentazione e tooling | Anteprime e sorgenti copiabili non sempre equivalenti |
| A3 | P1 | Documentazione | Indicazioni contraddittorie su Grid/Row e versione CDN incoerente |
| A4 | P1 | Dimostrazione del prodotto | Examples non contiene ancora un'applicazione completa da valutare |
| A5 | P2 | Libreria e pattern documentati | Fasce e azioni richiedono decisioni di composizione poco esplicite |
| A6 | P2 | Libreria | Il flow non copre uniformemente l'introduzione di una pagina |
| A7 | P2 | Catalogo docs | Larghezze e miniature cambiano peso visivo con il numero di ricette |
| A8 | P2 | Contenuti e presentazione docs | Lettura lunga e quickstart condividono troppo lo stesso percorso |
| A9 | P2 | Tabelle e contenuti docs | Rientrare nel viewport non garantisce dati facili da leggere |
| A10 | P2 | Comunicazione e home | La prova tecnica è più sviluppata della prova di un prodotto finito |
| A11 | P3 | Navigazione docs | La scoperta dei comandi mobile va verificata con task reali |

**A1. Card: il problema principale è la relazione fra contenuto e altezza**

Riproduzione: aprire la fixture senza CSS docs,
`/private/tmp/cirth-ux-audit-2026-11-05/isolated/index.html`, a 1440px. La prima `.grid` contiene una card semplice, una con fasce e una
con immagine. Le tre card diventano alte 406.1px. Nella card con fasce il
footer termina circa 195.1px prima del bordo inferiore; nella card con
immagine la distanza è 1px. Nella seconda griglia il footer della card con
titolo lungo lascia circa 220.1px sotto di sé.

La griglia allunga gli elementi, mentre l'article mantiene il normale flow.
Il footer chiude il contenuto ma non necessariamente il contenitore.
L'impressione di una cornice vuota è quindi riproducibile con il CSS della
libreria, non soltanto con il catalogo docs. A 390px le card passano su righe
diverse e questi vuoti scompaiono: non è una carenza universale di padding.

La fixture è uno stress test con contenuti eterogenei, non una prova che
ogni griglia di Cirth sia sbagliata. Mostra però una combinazione legittima
che il sistema deve gestire o spiegare meglio.

Proposta: confrontare card ad altezza naturale e card allineate con chiusura
in fondo, conservando il flow interno. Scegliere il comportamento atteso per
contenuti ripetuti, form e articoli editoriali. Un eventuale cambiamento
del default richiede prima una spec pubblica. Il CSS docs non deve correggere
questa relazione soltanto nelle proprie demo.

Accettazione: testo breve/lungo e footer presenti/assenti, in griglia e fuori,
a tre larghezze. Nessuna fascia appare come chiusura seguita da una seconda
zona vuota involontaria. Prova con il CSS distribuito in tutti i build e preset.

Prove: confronto desktop `review-isolated-1440.png` e misure
`geometry.json` nella stessa cartella temporanea, non più disponibile.
Sorgenti: [Card](../src/components/_card.scss),
[Grid](../src/layout/_grid.scss), [flow](../src/content/_flow.scss).

**A2. Il codice copiato deve produrre ciò che si vede**

Due discrepanze verificate:

- Text inputs mostra sette campi, disposti anche attraverso `.row`. Il
  listing adottato ne contiene tre e omette quelle righe.
- Typography mostra una composizione senza `article`; il listing copiabile
  aggiunge un `article`, che in Cirth introduce superficie, bordo e padding.
  Omette anche il paragrafo di enfasi presente nell'anteprima.

Il problema è nel contratto didattico. Un frammento ridotto è lecito se
presentato esplicitamente come tale; non può sostituire il sorgente completo
senza spiegazione. Per un framework che promette HTML prevedibile, questa
discrepanza pesa più di una rifinitura estetica.

Proposta: una sola fonte per anteprima e codice completo; eventuali estratti
separati e dichiarati. Verificare anche il percorso `adoptListing`, che oggi
può sostituire il sorgente della demo con un listing scritto a mano.

Accettazione: copiare il codice completo in una pagina che carica soltanto
Cirth riproduce struttura, disposizione e aspetto dell'esempio mostrato.

Sorgenti: [demo Text inputs](src/content/demos/forms-text-inputs.html),
[pagina Text inputs](src/pages/forms/text-inputs.md),
[demo Typography](src/content/demos/typography.html),
[pagina Typography](src/pages/content/typography.md),
[shortcode e adozione del listing](eleventy.config.js).

**A3. Le istruzioni devono concordare**

Text inputs consiglia Grid per affiancare campi. La guida Grid dice di non
usarla per i campi e indirizza a Row. La demo dei campi usa già Row.
Installation carica `@0.17.0` nel link CDN ma spiega che l'URL contiene
`@0.16.0`. Non è stata verificata la risposta del CDN: il rilievo riguarda
esclusivamente questa incoerenza interna.

Proposta: una regola decisionale unica per i layout e valori di versione
derivati da una fonte condivisa. Sono correzioni editoriali da fare prima
di chiedere al lettore di fidarsi di comportamenti più complessi.

Prove: [Text inputs, riga 59](src/pages/forms/text-inputs.md),
[Grid](src/pages/layout/grid.md), [Installation](src/pages/installation/index.md).

**A4. Manca la prova end-to-end pubblicamente navigabile**

Examples, presente nella navigazione principale, mostra il lavoro in corso
sull'app CRUD e rimanda alle ricette. Il contenuto lo dichiara onestamente,
ma non consente ancora di giudicare un prodotto completo. Esistono già
specimen interni utili; il visitatore non riceve un percorso equivalente
per esplorare un'applicazione e ricavarne il markup.

Proposta: completare un caso rappresentativo con elenco, dettaglio, form,
stati vuoti, errori e conferma di un'azione. Il server o htmx possono
governare il comportamento; l'aspetto deve restare verificabile con Cirth.
Finché manca, dare al link di navigazione un'aspettativa coerente col contenuto.

Accettazione: il visitatore può completare un piccolo workflow, vedere gli
stati e aprire il sorgente pertinente, senza dedurre il prodotto da miniature.

**A5–A6. Rendere esplicita la grammatica delle composizioni**

Il sistema ha già una grammatica del flow. Le lacune sono nelle combinazioni:

- Un `footer` con un singolo metadato riceve lo stesso tipo di fascia di una
  chiusura con azioni. In alcune card questo è appropriato; in altre dà troppo
  peso a un'informazione secondaria. È un giudizio di composizione da validare,
  non un motivo per eliminare tutti i separatori.
- `.row` riempie la riga e usa un minimo di 12rem. È adatta a molti campi;
  per azioni brevi può far diventare prominenti anche quelle secondarie o
  impilarle molto presto. La pagina Card usa un override pubblico di 9rem.
  È un'API legittima, ma mostra che il pattern di azioni non è ancora spiegato
  come scelta autonoma. Documentare azioni naturali, estese e impilate, usando
  capacità pubbliche; proporre una capacità nuova solo se manca davvero.
- Nella fixture `main > header + section`, l'introduzione e il primo titolo
  di sezione hanno una distanza fra i due contenitori di 0px. Le sezioni
  successive hanno invece il passo chapter. Il flow degli elementi esiste,
  ma questa struttura semantica resta da chiarire.

Per media, titolo, sommario, metadati e azioni servono alcuni esempi canonici,
con risultati precisi e limiti dichiarati. Il criterio rimane che la
composizione di base sia convincente senza CSS correttivo dei componenti.

**A7. Recipes: la miniatura deve aiutare a scegliere**

A 1440px le card della prima sezione sono larghe circa 394.7px. Le sezioni
con una ricetta hanno una card da 1216px; Navigation usa card da 600px.
È il comportamento previsto di `.grid`, ma in un catalogo fa dipendere
il peso visivo dal numero di elementi, anziché dal loro significato.

A 320px la card contiene bordo esterno, fascia, stage e una seconda card
in miniatura. Il testo interno è molto piccolo e le composizioni alte
vengono ritagliate. La centratura corretta non basta a rendere la miniatura
una buona anteprima. I metadati ricevono inoltre una fascia importante
rispetto alla loro funzione.

Proposta: scegliere un modello di catalogo coerente con la griglia pubblica,
valutando anche una raccolta unica con filtri. Per la preview confrontare
miniature generate dagli snippet reali a viewport controllato, con un punto
focale pertinente. La pagina di dettaglio conserva il rendering autentico.
Non cambiare globalmente Grid soltanto per correggere questo indice.

Accettazione: una sezione con uno, due o cinque elementi non altera
involontariamente la gerarchia; a 320px la miniatura rende riconoscibile il
tipo di interfaccia senza richiedere la lettura del suo testo.

**A8–A10. Dare al lettore un percorso più breve verso il risultato**

Installation spiega manifest, lockfile, `head`, attributi del link e import
con cura. Il quickstart però attraversa numerose spiegazioni prima della
pagina minima completa. Proposta: risultato copiabile e verifica immediata
come primo percorso, spiegazioni e casi alternativi come approfondimento.
La versione estesa resta utile e non va sacrificata.

Nelle tabelle, stringhe come `text`, `email` e `password` si spezzano su più
righe a 320px. Il controllo dell'overflow protegge il documento ma peggiora
la lettura dei dati. Scegliere per ciascun esempio le colonne indispensabili,
la larghezza minima e lo scroll del contenitore. Non imporre indiscriminatamente
`nowrap` a tutte le tabelle o ridurre il font per farle rientrare.

La home comunica bene il rapporto sorgente/risultato. Il seguito insiste
soprattutto su dimensioni, runtime e meccanica del framework. Una prova di
interfaccia completa dovrebbe arrivare prima e completare questi argomenti.
Il visitatore deve poter valutare il risultato estetico oltre al costo tecnico.
Questo è un giudizio editoriale; l'effetto sulla conversione non è misurato.

**A11. Navigazione mobile: ipotesi da testare**

Il menu a tre punti, le due disclosure di navigazione e lo spostamento dei
controlli richiedono una verifica di scoperta. Le etichette accessibili
esistono; qui non viene dichiarata una violazione WCAG. Far trovare a
sviluppatori nuovi una ricetta, un token e il cambio preset, osservando dove
cercano e se distinguono navigazione globale e indice della pagina.

**Direzione estetica raccomandata**

Una base precisa, sobria e leggermente calda. La firma può stare nei neutri
attuali, nel rapporto fra raggi di contenitori e controlli, nella qualità dei
gruppi e in un accento ben distribuito. Il magenta può restare riconoscibile
senza essere richiesto su ogni titolo e superficie. I link testuali devono
continuare a essere identificabili; neutralizzare il rumore non significa
nascondere le possibilità di interazione.

| Livello | Che cosa rende riconoscibile Cirth | Che cosa deve lasciare libero |
| --- | --- | --- |
| Libreria | Ritmo, geometria coerente, qualità dei controlli, gerarchie e stati | Settore, tono del prodotto, contenuti e composizioni specifiche |
| Tema del prodotto | Ruoli stabili e pochi input pubblici comprensibili | Accento, font e geometria entro la personalizzazione documentata |
| Sito Cirth | Logo, voce editoriale, hero, illustrazioni e dimostrazioni | Il sito non deve imporre la propria cornice alle demo |

Il default deve essere convincente senza CSS aggiuntivo. Un adottante che
vuole il proprio brand può usare i token pubblici esistenti, senza dover
riscrivere selettori di card, campi e pulsanti. Una nuova scala di densità,
un font obbligatorio o una palette nuova non sono prerequisiti di questa
direzione.

**Reference selezionate, consultate il 5 novembre 2026**

Le osservazioni sui sistemi sottostanti sono tratte dalle fonti ufficiali;
la loro applicazione a Cirth è una proposta di design, non una prescrizione
delle fonti. Non consiglio di portarne le API React dentro Cirth.

| Reference | Perché è utile | Principio da trasferire a Cirth | Limite da rispettare |
| --- | --- | --- | --- |
| [Radix Themes: Card](https://www.radix-ui.com/themes/docs/components/card), [Inset](https://www.radix-ui.com/themes/docs/components/inset), [Theme](https://www.radix-ui.com/themes/docs/theme/overview) | Documenta dimensione, trattamento e media come decisioni distinte; il tema espone poche scelte globali | Reference principale per bilanciare card, tipografia e contenuto. Definire chiaramente l'anatomia prima della decorazione | Radix usa props e primitive dedicate. In Cirth il risultato va verificato con HTML e API pubblica minima; non copiare tutte le varianti |
| [Carbon: strategie tipografiche](https://www.carbondesignsystem.com/building-blocks/foundations/typography/style-strategies), [Themes](https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview) | Distingue impieghi produttivi ed espressivi e mantiene i ruoli del tema | Separare lettura/editorialità e lavoro sui dati, usando i ruoli che Cirth già possiede | Non imporre IBM Plex, il vocabolario IBM o una compattezza pensata solo per console enterprise |
| [Geist: Materials](https://vercel.com/geist/materials), [Colors](https://vercel.com/geist/colors) | Collega bordi, superfici e ombre a una gerarchia; raccomanda elevazione contenuta e bordi non duplicati | Ridurre il rumore delle cornici annidate, distinguere superficie a riposo e overlay | Non trasformare Cirth in una copia monocromatica di Vercel; conservare la palette e la firma attuali |
| [GOV.UK: Headings](https://design-system.service.gov.uk/styles/headings/), [Type scale](https://design-system.service.gov.uk/styles/type-scale/) | Rende espliciti struttura, contesto di lettura e gerarchia tipografica | Reference per la documentazione: una pagina deve rendere evidenti scopo, percorso e azione successiva | Non trasferire automaticamente font proprietario, proporzioni e identità istituzionale al default della libreria |

Per confrontare i risultati, aprire anche il
[playground Radix](https://www.radix-ui.com/themes/playground), non soltanto
la sua landing page. La qualità da cercare è quella di una UI normale,
composta con contenuti reali.

Due confronti secondari hanno un ruolo circoscritto:

- [Pico Card](https://picocss.com/docs/card) è un riferimento vicino per
  l'anatomia semantica con `article/header/footer`. Aiuta a verificare la
  semplicità del markup, ma riprenderne la stessa anatomia non risolve da
  solo i problemi di composizione osservati. Il sito dichiara attualmente
  che il progetto non è più mantenuto: qui è un confronto documentale,
  non una raccomandazione di dipendenza.
- [Spectrum 2 Brand](https://spectrum.adobe.com/foundations/visual-language/brand)
  distingue diversi asset e contesti di branding nell'app. È utile per
  ragionare su dove collocare l'identità. Il linguaggio espressivo di un
  ecosistema di prodotti non è però il vincolo giusto per il default di un
  framework generalista.

**Sequenza di lavoro proposta**

1. Correggere le discrepanze editoriali A2–A3 e rendere automatica la parità
   fra esempio completo e anteprima. Non serve una revisione della palette.
2. Prototipare A1 e le anatomie di card: testo, media, form e dati, con
   contenuti corti e lunghi. Valutare altezza naturale e footer allineati.
   Scrivere una spec prima di cambiare comportamenti pubblici.
3. Costruire una dimostrazione completa: elenco/dettaglio, modifica, errori,
   stato vuoto e conferma. La UI di base usa soltanto Cirth; comportamento
   applicativo e personalizzazione opzionale sono dichiarati separatamente.
4. Rifinire il linguaggio visivo usando le reference selezionate: gerarchia,
   superfici e rapporti di spazio. Rivedere ogni scelta anche in dark.
5. Rivalutare catalogo, quickstart e home attraverso task con persone nuove
   al progetto. Confrontare le osservazioni con le ipotesi A8–A11.

**Criteri per scegliere una proposta**

- Copiando un esempio completo, il risultato corrisponde all'anteprima.
- Card corte/lunghe e con/senza fasce mantengono una composizione deliberata,
  in colonna e in griglia. I problemi del componente sono risolti nella libreria.
- Contenuto, metadati, campi e azione primaria si distinguono senza richiedere
  una spiegazione dell'implementazione o affidarsi soltanto al colore.
- Le tabelle preservano la leggibilità dei dati, oltre al reflow del documento.
- La stessa base può sostenere un'applicazione operativa, un sito editoriale
  e una piccola interfaccia commerciale. L'eventuale brand usa token pubblici;
  non sono necessari override locali dell'aspetto dei componenti.
- Restano semantica, font di sistema di default, target, focus, contrasto,
  reduced motion, forced colors e modalità supportate. Questa lista è un
  criterio della futura implementazione, non una nuova certificazione.

Non sono stati modificati stylesheet, demo, baseline, manifest o branch
durante questo audit. Gli interventi restano proposte da valutare sul
rendering, con la distinzione fra libreria, esempi e sito mantenuta esplicita.
