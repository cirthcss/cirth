# Prompt: correggere ritmo, card e documentazione

Lavora in questo repository per correggere l'estetica di Cirth e della sua
documentazione. Porta il lavoro fino all'implementazione e alla verifica.
La palette attuale deve rimanere invariata.

Leggi `AGENTS.md`, `docs/AGENTS.md`, `.github/CONTRIBUTING.md`,
`specs/README.md` e questi documenti:

- `specs/component-rhythm-and-card-composition.md`: contratto pubblico in draft,
  vincoli, domande da risolvere e criteri di accettazione;
- `docs/design-refinement-plan.md`: responsabilità del sito, sequenza e verifica;
- le sezioni pertinenti delle spec collegate su flow, tipografia, superfici e
  raggi, verificandole contro il codice attuale. Le note storiche conservano
  le vecchie decisioni, non autorizzano a cambiare la palette di questo lavoro.

Il problema da risolvere è una combinazione di spaziature poco convincenti,
card dalla composizione debole e densità editoriale/applicativa poco distinta.
Sono ipotesi da verificare sul rendering corrente. Cirth possiede già un
sistema di spaziatura per relazioni e le card hanno già un'ombra di contatto:
non partire dal presupposto che queste capacità manchino.

## Attribuisci ogni difetto prima di correggerlo

1. **Libreria:** geometria e composizione delle card, relazioni tra titolo,
   descrizione, campi, aiuti, gruppi e azioni che risultano sbagliate anche con
   il solo CSS distribuito. Le correzioni vanno in `src/**/*.scss`.
2. **Documentazione:** gerarchia della pagina, misura e ritmo del testo,
   sidebar/outline/header, cornice e dimensioni delle demo, pannelli del
   codice e composizione della home. Le correzioni vanno nei sorgenti docs.
3. **Esempio:** struttura e contenuto di una composizione particolare.
   Correggi il markup quando è il problema. Le ricette continuano a usare
   soltanto il CSS pubblicato, senza stili correttivi o nuove classi locali.

Riproduci lo stesso HTML fuori dal sito e dentro la demo per stabilire il
confine. Non mascherare una card poco riuscita con override della
documentazione. Non modificare il framework per risolvere una cornice docs.

## Procedura

- Controlla branch, stato del tree, istruzioni locali e attività concorrenti.
  Preserva il lavoro esistente, inclusa l'area Recipes/Examples. Non
  interrompere processi di altre sessioni. Se i controlli necessari per
  escludere un conflitto non sono disponibili, segnala il limite prima di
  avviare suite che condividono output.
- Costruisci e acquisisci il baseline attuale. Registra artefatto, versione
  del pacchetto, SHA o diff del working tree, browser e versione, viewport e
  percorsi delle immagini. Non usare i vecchi screenshot v0.16 come prova
  dell'aspetto corrente di 0.17.0.
- Prepara una diagnosi breve per proprietario, con distanze misurate e
  schermate rappresentative. Compara card titolo/testo, card con form e card
  con header/footer, anche con testo lungo e su schermi stretti.
- Prototipa prima la libreria. Correggi grouping, insets e allineamenti prima
  di intervenire sulle ombre. Confronta il trattamento attuale delle fasce
  con un'alternativa più leggera usando i ruoli cromatici esistenti.
- Risolvi le domande aperte della nuova spec e scrivi valori esatti,
  comportamento di fasce/separatori, token coinvolti e migrazione prima di
  modificare i sorgenti della libreria. Procedi autonomamente nelle scelte
  di design entro questi vincoli; la spec draft non richiede un'altra
  approvazione. Se emerge un nuovo cambiamento pubblico fuori ambito,
  scrivine il contratto prima di implementarlo.
- Mantieni la grammatica del flow. Cambia i valori globali soltanto se i
  casi isolati mostrano che una correzione locale non basta. Non introdurre
  una nuova API di densità per risolvere queste pagine.
- Implementa e verifica i componenti, poi correggi il sito: tipografia
  editoriale nella colonna di lettura, navigazione compatta, componenti
  autentici nelle demo. Dai più gerarchia al titolo docs localmente, senza
  ingrandire tutti gli `h1` distribuiti.
- Rifinisci cornici delle demo, relazione preview/codice e home. Evita di
  aggiungere effetti per compensare una composizione debole.

## Vincoli

- Conserva palette, scale, canvas, colori di stato, valori dei ruoli
  cromatici e loro derivazioni, anche nei preset e in light/dark.
- Mantieni font di sistema, semantica, CSS-only, browser floor, modalità
  default/classless/scoped/classless-scoped e override pubblici.
- Conserva target ordinari di almeno 44px, eccezione nav esistente a 40px,
  focus, contrasto, reduced motion e forced colors. Non ottenere compattezza
  riducendo indiscriminatamente controlli o testo.
- Rispetta il confine demo: il CSS docs può disporre la cornice, non
  ridisegnare i componenti al suo interno. Preserva la parità sorgente/preview.
- Non modificare a mano output generati, archivi `docs/versions/`, workflow
  di release o safeguard. Non fare release, commit, push o PR in questo task.
- Non caricare nuove baseline e non modificare `tests/visual-baselines.json`.
  Questo prompt non autorizza la pubblicazione di baseline.

## Verifica e consegna

Esegui `npm run lint && npm run build && npm run check:dist`, poi i controlli
pertinenti elencati nella spec: size, tokens, docs build, behavior, a11y e
visual. Prima delle suite lunghe verifica che non ci siano attività in
conflitto; non eseguirle contemporaneamente su output condivisi.

Controlla tutti i selector build e i preset. Ispeziona almeno home, Card,
Text inputs, Typography, una guida lunga e Recipes a 1440px e 390px in
light/dark, più il reflow a 320px. Per la libreria usa fixture isolate con
il CSS reale e `tests/helpers/render.js`; aggiungi test per regressioni di
comportamento, non per ricopiare l'implementazione.

Confronta esplicitamente i colori col baseline: `check:tokens` da solo prova
coerenza interna, non che la palette sia rimasta uguale. Ispeziona tutte le
differenze visuali intenzionali. Se rigeneri snapshot locali per validarle,
lascia i set non pubblicati e segnalali. Riporta separatamente eventuali
mismatch contro le baseline precedenti.

Aggiorna documentazione pubblica, migrazione e ledger della spec con ciò che
hai verificato realmente. Mantieni i verdetti `Reported` e `Invalid` quando
manca una nuova prova, senza cancellare la storia.

Consegna un riepilogo diviso in **Libreria**, **Documentazione**, **Esempi**,
con i default cambiati, i percorsi delle schermate prima/dopo, i controlli
eseguiti e gli eventuali problemi rimasti. Non fermarti alla proposta o al
primo miglioramento locale.
