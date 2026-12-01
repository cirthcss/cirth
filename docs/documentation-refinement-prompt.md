# Prompt per Claude: rifinitura delle docs con revisori

Questo intervento è stato eseguito il 15 novembre. Le nuove richieste sono
nel successivo [audit di interazione e motion](interaction-and-motion-review.md).
Per implementarle usare il [nuovo prompt per Claude](interaction-and-motion-implementation-prompt.md).
Non rilanciare questo prompt per ripristinare la colonna destra vuota sulla
landing o il divieto di intervenire sulla libreria: quei confini sono
superati dal nuovo task. `check:size` dovrà diventare informativo, come
richiesto dal maintainer, senza modificare i guard di pubblicazione.

Applica la revisione successiva al primo riordino della documentazione.
Leggi `AGENTS.md`, `docs/AGENTS.md`, la sezione Revisione richiesta dopo
l'implementazione di `docs/documentation-review.md` e la proposta
`docs/editorial-style.md`. Verifica il contratto corrente dell'explorer
contro `docs/demo-explorer-design.md` e i sorgenti.

Il primo riordino è già nel working tree. Non ripartire dal primo prompt
e non ripristinare le sue indicazioni superate. Mantieni Examples nella
navigazione, nella posizione attuale, con la pagina Coming soon invariata.

## Coordinamento e subagenti obbligatori

Sei il principale: implementi e coordini il lavoro. Delega le review ai
profili condivisi in `agents/`, leggendo anche `agents/README.md`:

| Subagente | Responsabilità in questo task |
| --- | --- |
| `cirth-editorial-reviewer` | Chiarezza, concisione, terminologia, utilità per principianti e fedeltà tecnica prima/dopo. Review dei tre campioni e di ogni lotto successivo. |
| `cirth-ux-reviewer` | Landing con sole card, orientamento, geometria costante della colonna, raggruppamento degli strumenti e lettura su mobile. |
| `cirth-a11y-reviewer` | Semantica e nomi dei controlli con icone, ordine di lettura e Tab, focus, stati, reflow e correttezza delle spiegazioni di accessibilità. |
| `cirth-css-reviewer` | CSS del sito, breakpoint e track riservata al TOC, assenza di regressioni nella libreria, confine delle demo e conservazione dell'isolamento dei preset. |

Invoca questi subagenti esplicitamente per nome. Sono revisori in sola
lettura, non implementatori: **tu resti l'unico writer e l'unico coordinatore
di browser, build e suite**. Non delegare modifiche di file, generazione di
asset, comandi o altre deleghe. Non sostituire le loro review con una tua
auto-revisione dichiarata come indipendente.

In questo checkout `.claude/agents` punta a `../agents`: verifica il
collegamento senza creare duplicati. Se un profilo non è disponibile nel
runtime, segnala il limite reale; non modificare permessi o salvaguardie,
non simulare una chiamata e non dichiarare eseguita quella review. Prosegui
le attività indipendenti che puoi completare.

Mantieni al massimo tre revisori attivi contemporaneamente e rispetta gli
eventuali limiti inferiori del runtime. Parallelizza soltanto review
indipendenti. Durante una review non cambiare i file esaminati: usa uno
snapshot identificato oppure attendi i rilievi sul lotto prima di editarlo.
Non usare worktree nati dal solo HEAD come se includessero il working tree
non committato. Il principale garantisce che tutti leggano lo stato giusto.

Fornisci a ciascun revisore:

- Task ristretto, file assegnati, vincoli ed esito richiesto.
- Percorso e identificatore dello stato esaminato, diff o copie prima/dopo.
- Sorgenti e contratti pertinenti, separati dalle proposte non implementate.
- Per UX/a11y/CSS, schermate delle pagine pertinenti, DOM o albero AX,
  misure, comandi e risultati necessari al ruolo, prodotti dal principale.
- Un brief che chieda rilievi con gravità, prova concreta, conseguenza,
  correzione e criterio di verifica, dichiarando le aree non esaminate.

La disponibilità di soli Read, Glob e Grep è intenzionale. Un revisore che
non ha schermate non approva l'estetica; chi non ha prove con screen reader
non approva gli annunci. I log di altre sessioni restano prove riportate
finché non vengono riprodotti qui.

### Sequenza di lavoro

1. Fai l'inventario iniziale e conserva uno stato di confronto. Identifica
   il perimetro delle pagine correnti e i contenuti esclusi. Verifica che
   build e suite non interferiscano con altre sessioni.
2. Delega al revisore editoriale la lettura di Card, Text inputs e
   Screen-reader only prima della riscrittura, per identificare informazioni
   da conservare. Chiedi agli altri revisori una valutazione iniziale mirata
   del piano nel rispettivo ambito, senza imporre loro tutto il repository.
3. Implementa landing e toolbar; riscrivi i tre campioni. Produci le prove
   pertinenti e fai esaminare il risultato ai quattro revisori, in lotti
   compatibili con il limite di concorrenza. Il revisore editoriale confronta
   i campioni prima/dopo; gli altri verificano i rispettivi rischi.
4. Risolvi gli errori dimostrati e usa i campioni corretti come riferimento.
   Prosegui la revisione di tutte le pagine correnti per gruppi gestibili,
   affidando ogni lotto al revisore editoriale. Se un rilievo riguarda
   semantica, accessibilità o contratto tecnico, coinvolgi anche il revisore
   competente. La revisione dei campioni è un passaggio operativo, non una
   richiesta di approvazione al maintainer.
5. Mantieni un registro compatto di copertura: file, esito, revisore e stato
   esaminato, modificato o invariato con motivo, rilievi e verifiche ancora
   necessarie. Una pagina invariata può essere revisionata; una pagina non
   letta non può essere dichiarata completata. Includi le guide di
   integrazione senza alterarne comandi, versioni e prove per ragioni di stile.
6. Esegui le verifiche finali e fai riesaminare le correzioni pertinenti.
   Registra per ogni rilievo se è risolto, non applicabile con motivo, o
   aperto. Se una review non evidenzia problemi, non ripeterla senza nuove
   modifiche o prove che giustifichino un altro giro.

Le review non introducono un diritto di veto su preferenze personali e non
autorizzano cambiamenti fuori ambito. Valuta i rilievi contro sorgenti,
contratto e richiesta. Correggi autonomamente gli errori nel perimetro;
registra i disaccordi motivati e i limiti concreti. Non fermarti al piano,
ai campioni o alla prima review quando puoi completare il lavoro.

## Landing e geometria

1. Riduci `/docs/` a titolo, una frase introduttiva e sei card: Get started,
   Reference, Foundations, Customization, Patterns e Recipes. Mantieni
   descrizioni brevi e un solo link per card. Niente demo, tutorial, liste
   Reference o Before shipping sotto le card.
2. Dai alle card destinazioni reali. Trasferisci i link del riferimento in
   un indice dedicato `/reference/`, ricavato dai gruppi pertinenti di
   `nav.js` senza una seconda configurazione manuale. Non aggiungere un
   livello collassabile superfluo alla sidebar. Mantieni accessibili i
   collegamenti Before shipping nelle pagine e nella navigazione pertinenti.
3. Aggiorna i link interni a `/docs/#reference`, incluso il pager delle
   guide. Per i link esterni conserva un alias del frammento che porti
   visibilmente alla destinazione Reference, senza ricreare il vecchio
   elenco o uno script che faccia navigare l'utente all'arrivo senza motivo.
4. Usa la stessa griglia e la stessa misura di lettura delle altre pagine.
   Riserva la colonna destra anche se non contiene un indice. Non emettere
   un landmark vuoto, un titolo On this page senza link o un controllo
   focusabile. Non allargare la colonna centrale per riempire quello spazio.
5. Verifica posizione e larghezza del contenuto passando da landing a
   riferimento con lo stesso viewport, sopra e sotto i breakpoint. Considera
   anche la comparsa della scrollbar tra pagine corte e lunghe. Le card
   si adattano alla colonna; non modificarne la geometria per farne entrare
   un numero fisso per riga.

## Strumenti delle preview

Usa due gruppi nel DOM:

```text
[Preview | Code] [icona Copy]          [sole switch luna] [Preset v]
```

- A sinistra Preview/Code e Copy. Copy conserva il testo visibile e aggiunge
  un'icona decorativa. Successo e fallimento mantengono i nomi e gli annunci
  corretti anche dopo l'aggiunta dell'icona.
- A destra lo switch dello schema e poi il dropdown dei preset. Lo switch
  conserva checkbox nativa, `role="switch"`, stato checked e nome stabile
  Dark preview. Sostituisci i testi Light/Dark visibili con icone sole/luna;
  mantieni il testo necessario in sr-only e le icone con `aria-hidden`.
  Evita annunci duplicati. Il nome non cambia insieme allo stato.
- Mantieni una distinzione visiva dello stato che non dipenda solo dal
  colore. Rendi comprensibili le icone anche a chi non usa uno screen
  reader, con descrizioni su hover/focus se necessarie; non usare tooltip
  come unico nome accessibile e non aggiungere una libreria per questo.
- Riusa il sistema di icone già presente nel sito. Mantieni il nome
  Preview preset sul select e i valori generati dal registro esistente.
- A larghezze ridotte i due gruppi vanno a capo nel loro ordine naturale:
  gruppo sinistro, gruppo destro. Non usare riordini CSS che separino ordine
  visivo e ordine di tabulazione, né ridurre troppo i target interattivi.
- Conserva comportamento senza JS, vista Code, dati dei campi, indipendenza
  locale, isolamento dei preset, cronologia e gestione degli errori.
  Non rifare il motore di isolamento per una modifica alla toolbar.

## Revisione editoriale

Applica lo stile proposto in `docs/editorial-style.md`: istruttivo, tecnico,
conciso e accessibile a chi conosce poco HTML. L'80% STE è un indirizzo
stilistico, non una metrica né una dichiarazione di conformità.

Inizia da Card, Text inputs e Screen-reader only. Confronta prima e dopo
per fedeltà tecnica, comprensibilità, termini, istruzioni e riferimenti.
Usa questi campioni per proseguire per gruppi su tutte le pagine correnti
della documentazione. Non fermarti dopo i campioni se puoi proseguire.

Conserva le spiegazioni HTML/accessibilità che cambiano una scelta o
permettono di usare correttamente un esempio. Definisci i termini necessari
nel punto d'uso; mantieni MDN vicino al concetto pertinente. Elimina
metafore, ripetizioni, incisi e spiegazioni generali non necessarie.
Non convertire raccomandazioni in obblighi e non introdurre garanzie nuove.

Perimetro: contenuti correnti delle docs e testo condiviso pertinente.
Examples resta invariato. Non riscrivere homepage promozionale, archivi,
licenze, attribuzioni, spec, documenti di rilascio o policy degli agenti.
Conserva API, codice funzionante, anchor e responsabilità browser/Cirth/app.
Aggiorna le descrizioni delle pagine quando non rispecchiano più il testo.
Non imporre sezioni o percentuali di taglio identiche a ogni pagina.

## Verifiche e consegna

Il working tree è condiviso: non annullare lavoro altrui o interferire con
processi esistenti. Usa una copia isolata se build e test entrano in
conflitto. Non modificare sorgenti SCSS della libreria, artefatti generati
a mano, versioni, baseline, budget o salvaguardie.

- Esegui build dei docs e verifica dei link, anche con prefisso di versione.
  Verifica alias e destinazioni aggiornate.
- Prova geometria della colonna centrale e wrapping dei gruppi a 320,
  390px e alle larghezze desktop pertinenti.
- Aggiorna i test mirati su layout, nomi accessibili e ordine dei controlli;
  verifica tastiera, colori forzati, testo ingrandito e stato disabilitato.
  Esegui le regressioni pertinenti su explorer e confine delle demo.
- Non dichiarare lo zoom reale al 400% coperto soltanto da un viewport a
  320px. Non dichiarare eseguito un test screen reader dall'albero AX.
- Controlla la fedeltà tecnica delle riscritture e mostra alcuni confronti
  prima/dopo. Non aggiungere un gate di conformità STE o di conteggio parole.
- Aggiorna il contratto corrente e lo stato della revisione, separando le
  prove eseguite ora dalle prove ereditate. Se una prova non è disponibile,
  dichiarala non eseguita.

Lascia un risultato reviewabile nel working tree, senza commit, push,
pubblicazioni o aggiornamenti delle baseline. Riporta cosa è cambiato,
verifiche eseguite e limiti concreti. Examples deve risultare invariato.

Nel riepilogo finale indica anche i subagenti effettivamente invocati, i
lotti da ciascuno esaminati, i rilievi risolti o aperti e la copertura
editoriale ottenuta. Non scrivere "review completa" se hai verificato solo
i tre campioni o se una review richiesta non è stata disponibile.
