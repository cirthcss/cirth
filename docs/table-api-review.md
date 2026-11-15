# Audit dell’API delle tabelle

Audit del 13 novembre 2026 sul working tree di `docs/recipes-page`, sopra
`b75dec5cc80052c0e62ccc06380032ea6e25f505`, package `@cirthcss/cirth` 0.17.0.
Questo documento registra risultati e proposte; il piano Draft collegato
nel follow-up specifica le successive modifiche, senza autorizzare una
release. Sorgente, test e baseline restano invariati.

Il dubbio è fondato: l’espansione contiene opt-in ridondanti e responsabilità
sovrapposte. Il problema non è il numero assoluto di classi. Cirth ammette
classi per scelte che HTML non esprime, ma il consumatore dovrebbe dichiarare
una scelta una volta sola, nel punto più piccolo che la identifica.
Il doppio opt-in era già nelle spec preparatorie; l’implementazione le ha
seguite. La correzione deve partire dai contratti.

Follow-up del 14 novembre: l’[audit generale delle classi](class-api-review.md)
contiene ora l’elenco aggiornato di cinque rimozioni e sostituzioni. La policy
è adottata in `AGENTS.md` e `specs/README.md`; il contratto Draft è
[native defaults and API reduction](../specs/native-defaults-and-api-reduction.md).
Le raccomandazioni iniziali sotto sono sostituite dalla tabella seguente;
le evidenze riprodotte delle tabelle restano valide.

Implementazione, 14 novembre: la riduzione e le correzioni elencate qui
(riga finale con righe nascoste, densità annidata, select e sticky) sono
implementate nel working tree sopra `b75dec5cc`, non committate. Evidenze e
limiti nella [spec](../specs/native-defaults-and-api-reduction.md); le
prove sotto riguardano l’artefatto `173a37b8…` e restano come registrate.

## Criterio usato

[About, Purpose e Principles](src/pages/about.md) stabilisce che HTML è
l’API primaria, le classi coprono significati mancanti, lo stato resta nativo
e ogni selettore/token deve giustificare il costo di manutenzione.

Da questi principi deriva la raccomandazione seguente, non una nuova policy:

1. Un elemento nativo identifica il contenuto; un attributo o stato nativo
   identifica lo stato. Non duplicarli con classi di stato.
2. Una classe può identificare una variante visiva o un layout che HTML
   non nomina. Conservarla è preferibile a inventare un ruolo ARIA.
3. Un solo opt-in per la stessa responsabilità. Una seconda classe deve
   esprimere una scelta indipendente.
4. Non inferire intenzioni applicative da `name`, posizione della colonna,
   presenza di un qualsiasi checkbox o nome accessibile.
5. Sostituire una classe con un `data-*` arbitrario non riduce l’API.
   Nemmeno comprimere molte opzioni in una classe generica riduce i contratti.
6. Il build classless deve offrire una base completa; non deve riprodurre
   automaticamente ogni variante del build con classi.

## Inventario e costo riprodotti

Confronto tra due copie isolate: sorgente di `b75dec5cc` e working tree
attuale. Entrambe compilate con `npm run build`; sul working tree anche
`npm run lint && npm run build && npm run check:dist` termina con exit 0.

| Misura | Baseline | Working tree | Differenza |
| --- | ---: | ---: | ---: |
| `dist/cirth.min.css`, gzip livello 9 | 19.899 B | 21.425 B | +1.526 B, +7,67% |
| `dist/cirth.scoped.min.css`, stesso metodo | 20.144 B | 21.711 B | +1.567 B |
| `dist/cirth.classless.min.css`, stesso metodo | 15.637 B | 15.995 B | +358 B |
| `dist/cirth.classless.scoped.min.css`, stesso metodo | 15.823 B | 16.195 B | +372 B |
| Identificatori di classe distinti in `dist/cirth.css` | 34 | 41 | +7 |
| Regole / rami di selettore nello stesso file | 584 / 879 | 633 / 941 | +49 / +62 |

Le sette classi aggiunte sono `.toolbar`, `.compact`, `.sortable`, `.sort`,
`.selectable`, `.selection`, `.sticky-header`. Il conteggio usa l’AST dei
selettori, include helper e guardie e non equivale al numero totale di
componenti pubblici. Si aggiunge il token `--cirth-table-sticky-inset`.
La crescita gzip include anche la base editoriale e le card: non è tutta
attribuibile alle classi. La compressione non permette di assegnare costi
additivi alle singole feature per semplice sottrazione tra build.

Il budget è stato aumentato secondo la procedura consentita dallo
[script](../scripts/check-css-size.js). Questo non è un aggiramento di una
protezione, ma il superamento del vecchio budget resta un segnale da valutare;
il nuovo check verde non giustifica da solo l’espansione dell’API.

## Decisioni consigliate sulle classi

| Superficie | Esito proposto | Motivo |
| --- | --- | --- |
| `.toolbar` | Conservare solo il layout start/end | Due gruppi indipendenti sono un bisogno frequente; togliere normalizzazione speciale dei form e clipping delle select |
| `.compact` | Conservare | La densità è una scelta indipendente, non uno stato semantico; non deve cambiare lo spacing di tutta la pagina |
| `.sort` | Conservare come unico opt-in del comando di ordinamento | Un bottone in un `th` potrebbe avere un’altra funzione; le colonne ordinabili ma non ordinate non hanno necessariamente `aria-sort` |
| `.sortable` | Eliminare il gate sulla tabella | Il controllo `.sort` identifica già la funzione; l’implementazione non offre un comportamento separato del contenitore |
| `.selection` | Conservare come unico opt-in della cella di selezione | Distingue il checkbox di selezione da un campo booleano dei dati |
| `.selectable` | Eliminare il gate sulla tabella | La cella esplicita e il suo checkbox bastano a identificare selezione e stato |
| `.sticky-header` | Eliminare dal nucleo inedito; ricetta opzionale verificata con fallback nativo | Geometria, focus e chrome sono applicativi; il workaround attuale resta un difetto |
| `.table-frame` | Eliminare dal nucleo inedito; card come composizione canonica | Migrare bande, nomi e insets insieme; decorazioni diverse diventano CSS applicativo |
| `.numeric` | Conservare l’intenzione, separarla dalla cornice | HTML non identifica automaticamente una colonna numerica; il requisito non dipende dal contenitore decorativo |
| `.controls` | Default nativo delle celle con controlli diretti; rimozione futura breaking | La nuova spec sceglie la migrazione; nessuna modifica già eseguita al CSS |
| `.striped` | Conservare | È una variante visiva indipendente e già esistente |

Il piano aggiornato conserva `.toolbar`, `.compact`, `.sort` e `.selection`
fra le sette classi dell’ultimo intervento, e riduce anche altre API come
specificato nell’audit generale. Non è una quota: ogni rimozione ha una
sostituzione e un confine di compatibilità. Il CSS corrente è invariato.

## Rilievi prioritari

### 1. Due doppi opt-in non esprimono scelte indipendenti

Priorità alta per l’API prima della pubblicazione.
Nel [sorgente della tabella](../src/content/_table.scss), righe 364–365,
ogni controllo sort richiede sia `table.sortable` sia `.sort`. Le regole di
selezione, righe 490–531, richiedono insieme `table.selectable` e
`.selection`. Lo stato è già correttamente letto da `aria-sort` e `:checked`.

In un prototipo in memoria ho rimosso dall’AST CSS i gate `.sortable` e
`.selectable` e dalle rispettive tabelle le stesse classi. Nel campione che
combina `.compact.controls`, sort, checkbox selezionato e bottoni ordinari,
gli stili confrontati restano identici nei tre motori: padding, bordo,
background, font, altezza minima e indicatori. I bottoni senza `.sort`
restano invariati. Non è una verifica completa della nuova cascade: prima
di implementare servono aggiornamento spec e test di tutte le composizioni.

Forma proposta: `thead > tr > th > .sort` e una cella `.selection` con
checkbox nativo. Nessuna inferenza da qualunque bottone o checkbox.

### 2. Due sistemi di contenitori e due layout di banda

Priorità media, architetturale.
La [card](../src/components/_card.scss), righe 85–170, riconosce il corpo
tabella e gestisce padding, bande e angoli. Il
[frame](../src/content/_table.scss), righe 180–333, ripete superficie,
perimetro, bande, angoli, form e pager. A questo si aggiunge il layout
[toolbar](../src/layout/_toolbar.scss).

Le differenze reali del frame sono header recessed, assenza di shadow e
supporto `.numeric`. Non vanno cancellate senza una scelta di prodotto;
non costituiscono però una ragione per legare l’allineamento numerico alla
cornice o mantenere due implementazioni dei medesimi layout.

La direzione del 14 novembre seleziona la card con tabella come composizione
canonica e rimuove il frame dal nucleo. Un pannello visivamente distinto
può essere una ricetta con CSS applicativo che dichiara soltanto le differenze. La documentazione è già contraddittoria:
[Card](src/pages/components/card.md), riga 33, dice «not a card» per una
tabella con filtri e pager, mentre da riga 181 documenta la table card.

### 3. Sticky ha superato il perimetro di una piccola variante

Priorità alta prima di considerare completo il lavoro.
Nel [sorgente](../src/content/_table.scss), righe 555–607, l’header aggiunge
un modello di bordi diverso, isolamento, stacking, una stima dell’altezza
fino a due linee, scroll margin su tutti i discendenti e un rialzo dei
controlli a fuoco. La stampa richiede un’ulteriore trasformazione del wrapper.

La prova riprodotta con Shift+Tab e intestazioni alte 83,5px registra
sovrapposizione tra campo e header in 20 passaggi Chromium, 6 Firefox e 14
WebKit. In quelle intersezioni il campo è effettivamente dipinto sopra
l’header. Questi conteggi descrivono la fixture, non frequenze d’uso reali.

Il test allora esistente, `tests/table-sticky.spec.js` righe 123–145 (rimosso
con l’implementazione del 14 novembre), verifica
un punto con `elementFromPoint`: dimostra che il controllo è sopra, ma non
che campo e intestazione siano entrambi leggibili e spazialmente separati.
Non dichiaro una violazione WCAG senza il relativo controllo. Il problema
accertato è un compromesso di composizione presentato come risoluzione
della visibilità del focus.

La direzione del 14 novembre colloca sticky in una ricetta applicativa:
ottenere vera separazione con una geometria dichiarata dall’applicazione
e un contratto verificabile. Finché non è chiuso, usare il fallback nativo
non sticky. Evitare di aggiungere altre classi per compensare
ogni nuova geometria di header.

### 4. Toolbar contiene un’eccezione che viola il proprio contratto

Priorità media.
Il [contratto](../specs/action-bar.md), righe 28–33, richiede di conservare
il valore della select e vieta il clipping come soluzione. Il
[sorgente](../src/layout/_toolbar.scss), righe 65–79, riduce la select e
applica `overflow: clip`; la documentazione ammette il valore tagliato.
Il test controlla che il box non sbordi e resti alto 44px, non la leggibilità
del valore. È coerente segnare il caso ancora aperto, non chiamarlo risolto.

Conservare il layout della toolbar e rimuovere il contratto di normalizzazione
speciale dei form. Il contenuto dei gruppi conserva i default o il layout
autorizzato dal prodotto; correggere esempi/test senza considerare il clipping
una soluzione. Non serve un altro modificatore.

## Difetti adiacenti riprodotti

- **Ultima riga visibile.** Le regole a righe 88–95 di `_table.scss` usano
  `:last-child`/`:last-of-type`, non l’ultima riga renderizzata. Un `tr hidden`
  finale, o un `tfoot hidden`, lascia un bordo di 1px sotto l’ultima riga
  visibile in tutti e tre i motori. Il contratto promette 0px.
- **Densità annidata.** `table.compact :is(th, td)`, riga 343, raggiunge anche
  una tabella interna priva di `.compact`: 6px/12px invece di 12px/16px nei
  tre motori. Serve un confine tra celle della tabella e tabelle annidate,
  non un’altra classe di opt-out.

## Cosa resta coerente con Cirth

La base editoriale non richiede nuove classi. Le card riconoscono una
struttura reale senza introdurre `.flush`. I controlli mantengono stato e
comportamento nativi. Non vengono aggiunte classi per ascendente, discendente
o selezionato, né runtime, grid ARIA o click impliciti sulle righe.

Anche fuori dalle tabelle, `.badge` e `.notice` nominano presentazioni che
HTML non definisce; `.card` evita di scegliere `article` soltanto per lo
stile; `.breadcrumb` evita di dipendere da una stringa accessibile in una
lingua. `.actions`, `.row` e `.group` hanno rispettivamente larghezza
naturale, ripartizione dello spazio e controlli visivamente uniti.
Questa distinzione giustifica il mantenimento di classi con contratti chiari.
Non ho ripetuto un audit comportamentale completo di questi componenti.

## Lavoro restante e ordine consigliato

1. Correggere le spec per un solo opt-in locale per sort e selection;
   chiarire la composizione canonica card/frame e l’autonomia di `.numeric`.
2. Ridurre l’API e consolidare toolbar/bande prima di pubblicare o fissare
   nuovi baseline. Rivedere anche l’esposizione classless di eventuali nuovi
   default nativi, senza inferire l’intenzione dei dati.
3. Risolvere sticky, select tagliata, righe nascoste e densità annidata.
4. Completare i punti non verificati: screen reader, zoom reale al 400%,
   confronto visuale Firefox/WebKit, tabelle vuote e con una sola riga per
   preset. La suite completa precedente ha tre fallimenti seguiti dal
   rerun mirato di Recipes; non è una nuova esecuzione completa verde.
5. Allineare l’header della card al testo delle celle è una decisione visiva
   di prodotto, non una conseguenza del semantic-first. La preview Recipes
   richiede una revisione della composizione del ritaglio: il codice ricava
   l’altezza da `width × 500 / 800`, quindi 640px non è un limite di altezza.
   Non ridurre il font o il componente per farli entrare nella preview.
6. Verificare lo stato del dev server e delle nuove sezioni senza terminare
   processi di altre sessioni; un riavvio non dimostra correttezza dell’API.

## Evidenza e limiti

Artefatto attuale riprodotto: `dist/cirth.min.css`, SHA-256
`173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c`.
Baseline ricompilata dal commit indicato: SHA-256
`445e6242fa3e06210c947d067e527e5f9bdd7a916fdc36cb26ab7d0868364a1d`.
Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5, Playwright 1.61.1,
Node 24.18.0. Esecuzioni locali in copie isolate, senza server o rete.

| Affermazione | Evidenza di questo audit | Verdetto |
| --- | --- | --- |
| Inventario, byte e build sopra riportati | Ricompilazione e AST PostCSS; gzip livello 9 | Verified |
| I due gate possono essere rimossi nel campione descritto conservando gli stili confrontati | Prototipo solo in memoria, tre motori; non una nuova implementazione completa | Verified (prototype) |
| Focus sticky sovrapposto all’header | Geometria e hit testing, tre motori | Verified |
| Bordo dopo righe nascoste e densità annidata | Computed styles su fixture minime, tre motori | Verified |
| Contratto toolbar incompatibile con il clipping adottato | Spec, sorgente e test letti; non nuova prova visuale della select | Verified (source) |
| L’intera suite behavior, accessibilità e confronto visuale attuali sono verdi | Report dell’agente: suite completa con tre fallimenti, poi rerun mirato; niente nuova esecuzione completa in questo audit | Reported; non stabilito |
| L’API ridotta funziona in ogni variante e preset | Non implementata; il prototipo copre soltanto gli stili elencati | Reported; da verificare |

Script, manifest dei sorgenti e risultati JSON temporanei:
`/private/tmp/cirth-api-audit-zvh7yoti/{audit-probes.cjs,audit-probes.json,audit-source-manifest.json}`.
Baseline temporanea: `/private/tmp/cirth-api-baseline-rx27s9lq`.
I percorsi temporanei non sono archivi permanenti. I casi e i limiti delle
prove sono descritti qui per permettere di riprodurli. Nessuna baseline
visuale è stata modificata o pubblicata.
