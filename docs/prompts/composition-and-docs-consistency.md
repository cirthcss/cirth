# Prompt: composizioni native e documentazione riproducibile

Esegui il primo intervento successivo all'audit UX/UI di Cirth. Lavora nel
branch corrente, preservando tutte le modifiche esistenti. Porta il lavoro
fino a implementazione, verifica visuale e documentazione dei risultati.

L'obiettivo è che una composizione comune risulti convincente con il solo
CSS compilato di Cirth e che il codice completo offerto dalla documentazione
riproduca ciò che l'anteprima mostra. La palette attuale rimane invariata.

**Contesto da leggere e verificare**

Leggi `AGENTS.md`, `docs/AGENTS.md`, `.github/CONTRIBUTING.md`,
`specs/README.md` e:

- `docs/design-audit-2026-11-05.md`, soprattutto A1, A2, A3, A5 e A6;
- `specs/component-rhythm-and-card-composition.md`, distinguendo il contratto
  pubblico dalle prove dei diversi artefatti intermedi;
- le sezioni pertinenti di `specs/grid-and-row.md`,
  `specs/container-owned-flow.md` e `specs/typographic-roles.md`;
- `docs/design-refinement-plan.md`, come resoconto del lavoro precedente.

L'audit è una diagnosi da riprodurre sullo stato corrente, non una prova
automatica che ogni card o pagina sia difettosa. Gli artefatti in
`/private/tmp/cirth-ux-audit-2026-11-05/` possono aiutare, ma potrebbero non
esistere più: ricrea le fixture quando serve. Registra versione del pacchetto,
SHA di base, diff locale, hash del CSS, browser/versione e viewport.

Il precedente prompt `docs/prompts/design-refinement.md` spiega il primo
intervento. Non va rieseguito come una seconda richiesta cumulativa di
riprogettare tutto il sito. Per questo intervento valgono gli obiettivi e i
criteri circoscritti qui sotto.

**Ordine e responsabilità**

1. Correggi affidabilità e parità della documentazione, A2–A3.
2. Risolvi il contratto di composizione card/griglia, A1, e chiarisci i
   pattern di fasce, metadati e azioni, A5.
3. Verifica e correggi la relazione fra introduzione e prima sezione, A6.
4. Adatta gli esempi e le pagine interessate alla soluzione nativa, senza
   aggiungere una seconda implementazione dei componenti nel CSS docs.

Per ogni modifica dichiara se appartiene alla libreria, al markup di un
esempio o alla cornice del sito. Non attribuire al framework un problema
esclusivo del catalogo e non compensare nella documentazione un problema
riproducibile con il solo CSS distribuito.

**1. Il codice completo deve riprodurre l'anteprima**

Verifica e correggi almeno questi casi:

- Text inputs: l'anteprima usa sette campi e alcune `.row`; il listing
  adottato ne contiene tre e omette la disposizione.
- Typography: il listing aggiunge un `article` assente dall'anteprima e
  omette un paragrafo. In Cirth quel contenitore cambia l'aspetto.
- Text inputs consiglia Grid per i campi, mentre Grid indirizza a Row e la
  demo usa già Row. Allinea le istruzioni al contratto corrente.
- Installation: il link CDN e la spiegazione citano versioni differenti.
  Usa la fonte di versione già prevista dal repository; non cambiare la
  versione del pacchetto e non sostituire gli hash SRI senza verificarli.

Censisci le demo che adottano un listing scritto a mano attraverso
`adoptListing`, in `docs/eleventy.config.js`. Correggi anche le discrepanze
equivalenti trovate. L'anteprima e il codice completo devono avere una fonte
unica. Sono ammessi estratti didattici separati, chiaramente dichiarati come
parziali, senza perdere l'accesso al sorgente completo.

Verifica il percorso reale dell'utente: preleva il codice completo esposto
nel sito, ricrealo in una pagina con soltanto Cirth e confrontalo con
l'anteprima. Un test che ricopia soltanto l'HTML interno della preview non
verifica questo requisito. Conserva copy, evidenziazione e parità nei percorsi
con e senza listing adottato; evita copie divergenti dello stesso esempio.

**2. Card e griglia devono comporsi deliberatamente**

Riproduci con `dist/cirth.min.css`, fuori dalla documentazione:

- una griglia di card corte e lunghe, con e senza header/footer;
- card con immagine, testo, form e metadati;
- titoli su più righe, descrizioni di lunghezza diversa e azioni che vanno
  a capo;
- le stesse card isolate e in colonna a 390px e 320px.

Nell'audit a 1440px le card di una riga si allungavano fino a circa 406px,
ma un footer terminava circa 195px prima del bordo inferiore. In un altro
caso restavano circa 220px dopo il footer. Sono misure di quella fixture,
non valori da codificare nei test.

Confronta prima due soluzioni: altezza naturale delle card e altezza
allineata con chiusura effettivamente in fondo. Scegli e documenta il
comportamento più coerente per la libreria, spiegando cosa succede con
contenuto corto/lungo, footer assente e form. Non imporre un footer a ogni
card o riempire i vuoti con elementi fittizi.

Prima di cambiare default, display, cascade, selettori o significato dei
token, scrivi il contratto nella spec pertinente, o in una nuova spec
circoscritta se il cambiamento non appartiene a quelle esistenti. Specifica
comportamento, compatibilità degli override, migrazione e alternative
scartate. Conserva le prove storiche e i verdetti `Reported` e `Invalid`.
Procedi autonomamente nella scelta entro questi vincoli: lo stato draft
della spec non richiede un ulteriore passaggio di approvazione.

La soluzione deve mantenere il flow interno corretto. Un nuovo contesto
flex o grid può cambiare il collasso dei margini e sommare gap e distanze:
misura questi effetti, anche quando la demo principale sembra riuscita.
Controlla contenuti ordinari, figure, liste, tabelle, fieldset e override di
padding, incluse le card flush documentate. Non modificare globalmente Grid
per ottenere soltanto una particolare larghezza nel catalogo Recipes.

**3. Rendere copiabili i pattern comuni**

Definisci e mostra poche composizioni canoniche:

- titolo, descrizione e link;
- media, titolo, descrizione e metadati;
- form con gruppi, aiuti e azione primaria/secondaria;
- header e footer quando rappresentano sezioni effettive del contenuto.

Per ciascuna scegli consapevolmente dove collocare metadati e azioni. Un
metadato in `small` nel corpo e una fascia di chiusura sono due scelte con
peso diverso. Valuta il risultato prima di cambiare il trattamento globale
di header/footer.

Usa semantica e classi pubbliche già disponibili. Il pattern di base deve
funzionare senza stylesheet aggiuntivo, attributi `style` o override di
token necessari a correggerlo. Le personalizzazioni opzionali restano
documentabili, ma devono essere presentate come tali.

Confronta azioni a larghezza naturale, estese e impilate. Chiarisci quando
usare `.row` e quando un gruppo ha un significato diverso. Non ridurre
indiscriminatamente i target e non aggiungere classi soltanto per far
coincidere una schermata. Se manca una capacità generale, dimostrala con
più casi reali e scrivine la spec prima di introdurre una nuova API.

Verifica inoltre `main > header + section`: nell'audit i due contenitori
erano adiacenti, mentre le sezioni successive ricevevano il passo chapter.
Stabilisci il ritmo atteso di questa struttura senza assegnare a tutti gli
header il comportamento di un capitolo. I band di card, modal e popover
devono conservare il proprio contesto. Mantieni la scala del flow salvo
nuove prove che ne richiedano il cambiamento.

**Direzione estetica e confini**

Usa come guida la direzione dell'audit: sobria, precisa, leggermente calda,
con una firma riconoscibile attraverso proporzioni e ritmo. Le reference
sono Radix per anatomia/composizione, Carbon per gerarchia e distinzione dei
contesti, Geist per disciplina delle superfici. Per gli aspetti utilizzati,
consulta le relative fonti ufficiali collegate nell'audit. Non convertirne
le API React in requisiti di Cirth.

Preserva palette, scale cromatiche, canvas, ruoli e derivazioni in tutti i
preset e schemi. Il confronto esplicito dei colori prima/dopo è obbligatorio:
`check:tokens` da solo verifica coerenza, non immobilità della palette.
Mantieni font di sistema di default, CSS-only, semantica, browser floor,
modalità supportate e override pubblici. Nessuna nuova API di densità.

Le demo e le card del catalogo devono ricevere il proprio aspetto dalla
libreria. Il sito può gestire impaginazione, filtro, dimensioni della cornice
e scala tecnica delle miniature. Non aggiungere regole locali per colori,
padding, type o ombre dei componenti. Non allentare i test o il guard del
confine demo per far passare una nuova deviazione.

Questo primo intervento non comprende un nuovo backend, l'app CRUD completa
di A4, un ridisegno della home o del catalogo, un cambio di logo, font o
palette. Le revisioni editoriali estese A8–A10 e la ricerca con utenti di
A11 restano passi successivi. Esegui gli adattamenti indispensabili alle
pagine interessate e riporta i problemi residui: non dichiarare risolto
l'intero audit.

**Verifica**

Controlla prima branch, dirty tree e attività concorrenti. Non interrompere
server o processi di altre sessioni. Se un dev server condivide gli output,
usa una copia isolata dei sorgenti con output propri e verifica che coincida
con il working tree. Non eseguire build e suite su artefatti condivisi
contemporaneamente. Non modificare a mano `dist/`, `docs/dist/` o gli stili
generati; non toccare `docs/versions/`.

Esegui `npm run lint && npm run build && npm run check:dist`, poi size,
tokens, docs build e i controlli behavior, a11y e visual pertinenti alle
modifiche, secondo la guida Contributions. Estendi le suite esistenti di
parità, flow, layout e composizione. Se tocchi flow comune o il contratto
di Grid, allarga la verifica ai loro consumatori. Non sostituire i test con
asserzioni che ricopiano le nuove dichiarazioni CSS.

Verifica tutti i build e i preset, override, focus, testo lungo, target
ordinari da almeno 44px e l'eccezione nav esistente a 40px. Conserva
contrasto, reduced motion, forced colors e testo editabile di almeno 16px.
Le classi di layout sono disponibili nei build class-enabled; verifica i
componenti semantici anche nei classless senza fingere che abbiano quelle
classi. Per fixture di test usa `tests/helpers/render.js` e il CSS reale.

Acquisisci prima/dopo a 1440px e 390px in light/dark, più reflow a 320px,
per le fixture e almeno Card, Text inputs, Typography, Grid, Row e Recipes.
Controlla anche una pagina con introduzione e prima sezione. Ispeziona tutte
le differenze intenzionali e distingui le nuove acquisizioni dal confronto
con le baseline storiche.

Non aggiornare snapshot, non caricare baseline e non modificare
`tests/visual-baselines.json`. Esegui i confronti senza rigenerazione delle
aspettative; registra separatamente immagini mancanti, mismatch, errori
funzionali e controlli non eseguiti. Nessun commit, push, PR o release.

**Criteri di completamento e consegna**

- Il codice completo offerto dalle demo interessate riproduce l'anteprima;
  gli estratti parziali sono dichiarati e non sostituiscono il sorgente.
- Le indicazioni su Grid/Row e i riferimenti di versione concordano.
- Le card con contenuto diseguale non mostrano una fascia di chiusura
  seguita da un vuoto involontario. La decisione fra altezza naturale e
  allineata è esplicita, verificata e documentata prima dell'implementazione.
- I pattern canonici sono copiabili con il solo Cirth, senza CSS correttivo.
- Introduzione e prima sezione hanno un ritmo deliberato, preservando i
  contesti compatti e la grammatica del flow.
- Le modifiche pubbliche hanno spec, prove e migrazione. I limiti delle
  verifiche restano espliciti e la palette è confrontata con il baseline.

Consegna un riepilogo per Libreria, Documentazione ed Esempi, con scelte e
motivazioni, default eventualmente cambiati, file, immagini prima/dopo,
comandi e risultati effettivi. Chiudi con una mappa degli ID dell'audit:
risolti, parziali, non riprodotti e fuori ambito. Includi il prossimo passo
raccomandato, senza avviare automaticamente gli altri interventi.
