# Prompt per Claude: interazioni, card e motion con revisori

Implementa il nuovo audit di documentazione e libreria descritto in
`docs/interaction-and-motion-review.md`. Completa sorgenti, documentazione,
migrazioni e verifiche nel working tree, senza commit, push, pubblicazioni
o aggiornamenti delle baseline.

## Fonti e perimetro

Leggi prima:

- `AGENTS.md`, `docs/AGENTS.md`, `agents/README.md`.
- `docs/interaction-and-motion-review.md` e le prove locali associate.
- `specs/README.md` e le quattro spec del task:
  `specs/native-hidden-state.md`, `specs/interactive-card-links.md`,
  `specs/button-like-links.md`, `specs/choice-presentation-and-motion.md`.
- I contratti precedenti richiamati da queste spec, le sezioni pertinenti
  del contesto architetturale e `docs/demo-explorer-design.md`.
- `docs/editorial-style.md` e il registro di copertura della rifinitura in
  `docs/documentation-review.md`, per completare soltanto le lacune rimaste.

Le spec sono Draft da implementare, non prove di comportamento già presente.
Verifica lo stato corrente, chiudi le decisioni tecniche nelle spec prima
di applicarle ai sorgenti e conserva le prove storiche senza promuoverle
automaticamente a Verified. Sono autorizzate le migrazioni breaking previste
dal task; non serve un nuovo checkpoint per ogni scelta ordinaria.

Questa fase **comprende gli SCSS della libreria**. Il vecchio divieto di
modificarli riguardava la rifinitura delle sole docs ed è superato. Anche
la preferenza della landing stretta con colonna destra vuota è superata:
ora l'overview deve occupare quello spazio. Non rilanciare i vecchi prompt.

Mantieni Examples nell'header, nella posizione attuale, con la pagina
Coming soon. Non completare o migrare l'applicazione CRUD in questo task.
Non modificare archivi, licenze o fatti delle versioni già pubblicate.
I cambiamenti globali della libreria non vanno nascosti con una copia locale
del vecchio CSS nelle docs.

## Subagenti e responsabilità

Invoca esplicitamente i quattro profili condivisi in `agents/`:

| Subagente | Review richiesta |
| --- | --- |
| `cirth-css-reviewer` | Piano e implementazione dei quattro contratti; cascade di hidden, pesi dei selettori, integrazione di `.button`, confini dei build, esclusione, prefissi, preset e riuso delle primitive nelle docs. |
| `cirth-a11y-reviewer` | Hidden/Tab/until-found, switch in forced colors e reduced motion, semantica link/button, focus, nomi delle card, tastiera dei radio, movimento e stati leggibili. |
| `cirth-ux-reviewer` | Overview larga, dimensioni uniformi e CTA, affordance delle card-link, nuovo segmented e qualità effettiva del motion, anche in sequenze temporali. |
| `cirth-editorial-reviewer` | Nuovi testi e migrazioni, distinzione browser/Cirth/applicazione, guide e pagine rimaste prive di review indipendente, fedeltà tecnica e MDN. |

**Tu sei l'unico writer e coordini browser, build e suite.** I revisori
mantengono Read, Glob e Grep: niente scritture, processi, generazione di
asset o deleghe da parte loro. Non usare un revisore generico come
sostituto silenzioso, né chiamare review indipendente la tua auto-revisione.

Verifica che `.claude/agents` punti ai profili condivisi senza duplicarli.
Se un profilo non è disponibile nel runtime, dichiara il limite e prosegui
il lavoro indipendente; non simulare la chiamata o cambiare salvaguardie.
Massimo tre revisori concorrenti, o il limite inferiore del runtime.

Ogni brief deve contenere file assegnati, obiettivo, vincoli, stato esaminato,
diff o prima/dopo e prove pertinenti. Non cambiare i file sotto una review:
fornisci uno snapshot identificabile o aspetta il responso sul lotto.
Screenshot, DOM/AX, misure, log e sequenze di fotogrammi sono prodotti da te.
Non pretendere un giudizio estetico senza immagini o una verifica del
movimento da due sole schermate statiche. Chiedi rilievi con prova,
conseguenza, correzione e controllo di accettazione.

## Sequenza operativa

1. Ispeziona working tree e processi; conserva una baseline riproducibile.
   Il lavoro non committato di altre sessioni non va annullato. Se servono
   build isolate, includi modifiche e file nuovi: un worktree dal solo HEAD
   non rappresenta necessariamente ciò che stai implementando.
2. Fai una review iniziale mirata con CSS/a11y e una valutazione UX delle
   alternative di card/segmented/motion. Prepara il piano di regressione
   prima di modificare i default. Non fermarti al piano.
3. Implementa report delle dimensioni e difetti nativi; verifica i contratti.
4. Implementa card-link e link-button; poi migra la composizione dell'overview.
5. Unifica `.segmented` ed explorer; rifinisci motion e icone con prove in
   movimento. Coinvolgi UX e a11y sul risultato reale, oltre a CSS sui sorgenti.
6. Completa documentazione e copertura editoriale, con review dei lotti.
7. Correggi i rilievi pertinenti, esegui i controlli finali e fai riesaminare
   le parti cambiate. Non ripetere review o suite verdi senza nuove modifiche
   o dubbi che lo giustifichino. Registra gli eventuali disaccordi motivati.

## 1. Dimensioni informative

Il maintainer ha chiesto esplicitamente di rendere **`check:size` un report,
non un gate**. Non aumentare i budget per far passare il controllo.

Riporta, per i bundle del manifest, byte minificati non compressi, gzip e
Brotli con parametri di compressione dichiarati. Dimensioni crescenti,
soglie superate o una nuova entry priva di budget non producono exit 1.
Un file previsto ma assente/illeggibile o una compressione fallita rimane
un errore operativo, non un numero da inventare.

Allinea script, test, chiamanti, messaggi e documentazione che descrivono il
vecchio gate. Non trasformare i vecchi budget in un altro blocco equivalente.
Non disattivare gli altri controlli, non modificare release guard, hook,
protezioni del repository o checkpoint di pubblicazione. La modifica
riguarda il peso come dato osservabile.

## 2. Difetti nativi

- Correggi hidden nei quattro build: componenti, gruppi semantici classless,
  input radio/switch e segmented. Usa l'intera matrice dell'audit, non solo
  la vecchia lista di `.actions`, `.badge`, `.group` e search.
- Mantieni `until-found` e il valore in grafie diverse. Prova rivelazione,
  ordine di Tab, rimozione dell'attributo e ripristino del componente.
- Tratta la rimozione dell'eccezione `[aria-hidden="false"][hidden]` come
  migrazione esplicita secondo spec; non aggiungere `.force-hidden`, ruoli
  cosmetici o regole unlayered con `!important`.
- Rendi il pomello distinguibile in forced colors, con colori di sistema
  e un'indicazione di posizione che sopravviva alla rimozione delle ombre.
- Correggi il movimento effettivo del pomello sotto reduced motion,
  incluso `::before`. Non basta modificare un token mentre una regola più
  specifica continua ad animare. Verifica frame e animazioni attive.

## 3. Card e link con presentazione button

- Completa `a.card[href]`: blocco fuori dalla grid, ink e superficie della
  card, nessuna sottolineatura propagata dall'anchor, feedback di hover,
  pressione e focus. Mantieni decorazioni semantiche esplicite dei discendenti.
- Non aggiungere `.interactive` o `.card-link`; non rendere interattive le
  card passive o quelle che contengono più azioni. Niente link annidati.
- Aggiungi una sola utility pubblica, `a.button[href]`, nei build con classi.
  Mantieni semantica link, Enter, Space, URL, nuova scheda e menu contestuale.
  Riusa le varianti esistenti senza introdurre una famiglia `.btn-*`.
- Migra i link di navigazione attivi che usano il ruolo solo per l'aspetto,
  escludendo Examples. Non rimuovere lo styling dei veri widget button e
  non dichiarare `role="button"` scorretto in assoluto.
- Verifica button/link, varianti, loading, flow, nav, group, actions,
  stampa ed esclusione per responsabilità. Non fare una sostituzione globale
  di tutti i riferimenti al ruolo. Un link non acquisisce `disabled` nativo
  e non diventa disabilitato perché sta in un fieldset disabled.

## 4. Overview

Allarga soltanto `/docs/` anche nello spazio del TOC. Mantieni titolo,
una frase e sei destinazioni, senza reintrodurre tutorial o liste lunghe.
Le altre pagine conservano misura di lettura e indice.

Usa la card-link della libreria. Le sei card hanno la stessa altezza
nell'intera griglia e `Learn more →` allineato in basso. La CTA è contenuto
dell'unico anchor, non un link annidato o una stringa generata dal CSS core.
Mantieni nomi accessibili specifici per ciascuna destinazione.

L'uguaglianza delle dimensioni si adatta al contenuto: niente altezze fisse
che tagliano testo, ellissi per far entrare le descrizioni o target ridotti.
Conserva URL, alias di frammenti e navigazione prefissata delle docs.

## 5. Segmented e motion

- Porta in `.segmented` la grammatica di Preview/Code: pista recessed,
  inset interno e selezione raised con bordo/ink chiari. Mantieni radio
  nativi, legend, frecce, valori, disabled, focus, RTL e risposta row/column.
- I radio possono essere nascosti solo visivamente dentro il loro target.
  Focus e selezione restano distinti anche senza colore. Conserva il minimo
  dichiarato di 44px per opzione; non imporre la vecchia densità della toolbar
  a tutte le form.
- Fai usare alle docs la primitiva implementata, eliminando la seconda
  copia del suo aspetto. Il CSS del sito dispone gli strumenti, senza
  simulare funzionalità assenti nei campioni della libreria.
- Per lo switch usa transform al posto di margin. Per segmented e icone
  scegli transizioni brevi e coerenti con i token esistenti. Valuta tempi
  intermedi, cambi rapidi, interruzioni e ripristino della pagina.
- La pillola condivisa scorrevole è subordinata a un prototipo CSS-only
  con larghezze variabili, RTL e layout a colonna al browser floor attuale.
  Se non regge quei casi, realizza il baseline completo sulle superfici
  delle singole opzioni e documenta il limite, senza JS obbligatorio o
  aumento del browser floor.
- Anima anche la transizione delle icone sole/luna nei controlli delle docs
  e nell'header, in uno spazio stabile. Evita il semplice cambio secco via
  display per gli elementi che devono dissolversi. Mantieni nomi, stato,
  focus, tooltip e comportamento senza JS.
- Nessuna classe `.animated`, opt-in motion o runtime JS distribuito.
  Focus e attivazione sono immediati. Niente animazioni automatiche al primo
  render, trasformazioni con reduced motion, salti di layout o transizioni
  indiscriminate dell'intera palette della pagina.

## 6. Documentazione e copertura rimasta

Aggiorna Card, Button/Link, Segmented, switch/motion, visibilità, token
pertinenti e Upgrading. Rimuovi le note sui difetti soltanto dopo la loro
correzione verificata. Conserva stile tecnico istruttivo, MDN e informazioni
necessarie a chi conosce poco HTML/accessibilità.

Completa la lettura indipendente di tutte le 53 guide, non una ricerca di
parole o il solo template comune. Conserva comandi, versioni e prove.
Includi Upgrading come guida attiva: revisiona la prosa e le nuove migrazioni
senza alterare fatti storici. Fai revisionare anche Contributions, Markup
comparison e 404. Non riscrivere le pagine già corrette per cambiare tono.

Mantieni un registro file per file e lotto per lotto: esaminato da chi,
modificato/invariato con motivo, rilievi chiusi/aperti e prove mancanti.
Una pagina invariata può risultare verificata; una pagina non letta no.

## Verifiche e consegna

Esegui almeno `npm run lint && npm run build && npm run check:dist`, il
report delle dimensioni, i controlli pertinenti su package/consumer, token,
prefisso, tooling ed esclusione, build/link delle docs e suite mirate ai
comportamenti cambiati. La modifica del size reporter deve avere verifiche
significative su dimensione elevata e file mancanti, non soltanto un log verde.

Copri i tre motori e i quattro build, preset/schemi pertinenti, tastiera,
form, focus, hidden/until-found, RTL, stampa, esclusione e override degli
autori. Verifica le nuove composizioni a 320/390px e desktop, testo lungo
e ingrandito, contrasto, forced colors e reduced motion.

Confronta visivamente prima/dopo e fornisci al revisore UX sequenze di
fotogrammi con tempi e stati per i movimenti proposti. Axe o AX non provano
annunci screen reader; una viewport di 320px non è zoom reale al 400%; una
media query emulata non è Windows High Contrast reale. Esegui le prove
manuali disponibili e dichiara precisamente quelle non disponibili.

Aggiorna ledger e stato delle spec solo per ciò che hai effettivamente
implementato e verificato, con artefatti, hash e versioni. Conserva le
righe Invalid e distingui le nuove misure dalle prove dell'audit precedente.
Aggiorna l'audit e il contratto dell'explorer per descrivere il risultato.

Consegna risultato, migrazioni, verifiche, subagenti effettivamente invocati,
rilievi risolti/non applicabili/aperti e copertura editoriale. Non dire
"tutto risolto" se restano review richieste non eseguite o prove mancanti.
Non fermarti al prototipo quando puoi completare il lavoro autorizzato.
