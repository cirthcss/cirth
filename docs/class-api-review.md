# Audit generale delle classi di Cirth

14 novembre 2026. Estensione dell’[audit delle tabelle](table-api-review.md)
all’intero vocabolario di classi emesso dal build default. Revisione di
sorgente, documentazione e contratti, con prove mirate sui layout in tre
motori. La revisione documentale aggiorna policy e spec Draft; CSS, test e
baseline restano invariati.

Il primo audit verificava in profondità le tabelle; sulle altre classi
conteneva un confronto preliminare. La conclusione generale va precisata:
**due classi con effetti differenti non meritano automaticamente due API nel
nucleo della libreria**. L’assenza di un equivalente HTML è un primo filtro;
servono anche frequenza d’uso, utilità per i consumatori e un contratto piccolo.

Implementazione, 14 novembre: le cinque rimozioni, i footer nativi di soli
comandi, le celle con controlli native, `.numeric` indipendente e la
toolbar ridotta al layout sono ora nel working tree sopra `b75dec5cc`, non
committati né pubblicati. Contratto, decisioni ed evidenze sono nella
[spec](../specs/native-defaults-and-api-reduction.md); le misure e i
verdetti qui sotto descrivono gli artefatti auditati e restano invariati.

## Elenco completo delle rimozioni proposte e sostituzioni

Direzione selezionata il 14 novembre con l’adozione del criterio di perimetro
in `AGENTS.md` e `specs/README.md`. Il contratto di futura implementazione è
[native defaults and API reduction](../specs/native-defaults-and-api-reduction.md).
La tabella seguente è l’elenco completo di questo intervento: **cinque classi**.
Non richiede di applicare le rimozioni al CSS in questa attività documentale.

| Classe da eliminare dal nucleo | Con cosa la sostituirei | Quando / perché |
| --- | --- | --- |
| `.sortable` | Solo `.sort` sul comando nel `th`, più `aria-sort` per lo stato | Prototipo inedito: il gate della tabella ripete l’intenzione locale |
| `.selectable` | Solo la cella `.selection` e lo stato del checkbox nativo | Prototipo inedito: nessuna seconda classe sul contenitore |
| `.table-frame` | Card con corpo tabella, `header`/`footer` nativi e `.overflow-auto`; `.numeric` utilizzabile nelle celle anche fuori dalla card | API inedita: una sola anatomia canonica; header recessed o assenza di shadow diventano eventuale CSS applicativo |
| `.sticky-header` | Ricetta applicativa opzionale con scrollport, altezza/inset, focus e stampa espliciti; tabella nativa non sticky come fallback | Prototipo inedito: rimuovere insieme `--cirth-table-sticky-inset` dal nucleo; il workaround difettoso non diventa accettabile perché copiato in una ricetta |
| `.controls` | Default delle celle con controlli diretti: inset ridotto, margini azzerati, bordi/stati/target conservati | Presente al tag v0.17.0: cambiamento breaking, con migrazione; il markup già dice che la cella contiene un controllo |

Le prime quattro appartengono al lavoro inedito. `.controls` è presente
al tag locale `v0.17.0` e richiede una migrazione breaking verso il default
nativo. Nessuna di queste classi è stata eliminata in questo task.
Devono scomparire anche i riferimenti ai nomi rimossi nelle esclusioni dei
selettori, non soltanto le regole principali. Non propongo nuovi alias,
`data-*`, ruoli ARIA o pacchetti per rimpiazzarle.

Le precedenti liste di dieci e sei vengono rettificate: **conservo `.truncate`, `.full-line`,
`.ghost` e `.contrast`**. Non basta poter riprodurre una classe in poche
righe CSS per giustificarne la rimozione. Le prime due sono utility mirate
per bisogni frequenti; per le altre due non è stata dimostrata la perdita
di utilità che renderebbe vantaggioso ridurre il catalogo. Eventuali revisioni
restano valutazioni separate dei casi d’uso, non rimozioni già scelte. La
rimozione di `.toolbar` è anch’essa ritirata: viene ridotta la sua
responsabilità, senza eliminare la primitiva.

### Cosa conservo e cosa cambia senza eliminare una classe

Conservo `.actions` e `.group`, perché separazione e unione dei controlli
sono bisogni distinti già dimostrati; i footer nativi di soli comandi devono
funzionare senza `.actions`. Conservo `.compact`, `.striped`, `.sort`,
`.selection`, `.numeric`, `.card`, le primitive di base e gli helper di
accessibilità/print/esclusione. `.numeric` perde il vincolo alla cornice.
`.breakout` resta il caso di breakout del container, senza nuove varianti.
Conservo `.toolbar` per due gruppi indipendenti start/end, limitandola al layout.

Conservo anche `.truncate` e `.full-line`: permettono di risolvere in HTML
bisogni comuni che HTML non esprime nativamente, evitando CSS ripetuto.
Resta valida la distinzione fra outline, ghost e contrast; un confronto
specifico potrà rivalutarle, senza presumere che siano equivalenti.

Il criterio corretto bilancia frequenza, chiarezza, responsabilità,
CSS ripetuto evitato e costo dell’API. Il numero di classi non è il risultato
da ottimizzare da solo. Le ricette servono ai pattern dipendenti dal contesto
applicativo; non devono scaricare ogni dettaglio ricorrente sul consumatore.

## Actions e group

Nel sorgente esiste `.actions`, non `.action`. Le due classi confrontate non
sono sostituibili mantenendo il risultato attuale:

| Caso con due pulsanti in 640px | `.actions` | `.group` |
| --- | --- | --- |
| Larghezze, campione Chromium | 69,72px / 84,98px | 312,36px / 327,64px |
| Distanza fra i box | 8px | 0px |
| Angoli adiacenti | Restano arrotondati | Diventano quadrati |
| Distribuzione | Larghezza naturale | I figli crescono nello spazio disponibile |
| Focus, contratto del sorgente | Sul controllo | Un contorno condiviso sul gruppo |

Firefox e WebKit confermano questi comportamenti, con differenze di misura
inferiori a 0,1px nel campione. La differenza di focus è letta dal sorgente;
questa prova non certifica ogni transizione da tastiera.

Fonti: [actions](../src/layout/_actions.scss), [group](../src/components/_group.scss).
Usare `.group` per ogni coppia di azioni cambierebbe geometria, gerarchia e
trattamento del focus. Il nome generico “group” non significa che il suo
contratto copra ogni insieme di controlli.

**Raccomandazione:** conservare l’intenzione del gruppo unito e quella delle
azioni separate, ma ridurre dove il consumatore deve dichiararle. Un dialog
con footer di soli comandi già dispone le azioni con flex, gap 8px e
allineamento finale senza `.actions`: verificato nei tre motori. Il
[sorgente del modal](../src/components/_modal.scss), righe 108–169, lo rende
esplicito. La direzione per i footer di card è ora risolta nel piano Draft, che chiude
la precedente domanda di [natural-width actions](../specs/natural-width-actions.md).

Questa estensione richiede un contratto limitato e prove: un footer con testo,
metadata o contenuti misti deve conservare il normale flusso. `.actions` può
restare l’opt-in fuori dai contesti riconoscibili. La classe su un solo
pulsante non dovrebbe essere il percorso raccomandato dalla documentazione.

## Toolbar: conservare il layout, ridurre le responsabilità

La precedente indicazione di eliminarla è ritirata. Disporre due gruppi
indipendenti è un bisogno frequente: filtri e comandi, conteggio/selezione e
azioni bulk, titolo e ricerca. Riscriverlo in CSS in ogni applicazione non è
un miglioramento automatico rispetto a una classe piccola e comprensibile.

| Primitiva | Responsabilità distinta |
| --- | --- |
| `.actions` | Un gruppo di comandi separati, alla larghezza naturale, che va a capo con gap |
| `.group` | Controlli uniti come un oggetto visivo |
| `.row` | Figli che si distribuiscono lo spazio e riempiono ogni linea |
| `.grid` | Colonne allineate anche tra righe diverse |
| `.toolbar` | Due gruppi indipendenti, al principio e alla fine della linea, con wrapping |

Conservo `.toolbar` come flex wrapping, allineamento centrale, gap e
posizionamento logico dei gruppi. Conservo soltanto le misure/margini dei
figli diretti necessari al layout. Tolgo dal suo contratto la disposizione
speciale dei form e dei loro campi/label, il ridimensionamento delle select
e `overflow: clip`. Le bande della card conservano il proprio padding.
Nessun ruolo ARIA o comportamento da widget viene aggiunto.

Il contenuto dei gruppi usa i default o una primitiva adatta; la toolbar
non converte automaticamente qualunque form in un filtro orizzontale.
Il CSS del prodotto resta nelle ricette per le scelte applicative specifiche.
La semplificazione richiede nuove verifiche: le misure storiche provano il
comportamento del prototipo attuale, non la futura assenza di regressioni.

## La crescita riguarda il sistema, non soltanto le tabelle

Ricompilazione del tag locale `v0.17.0` in una copia isolata, confrontata con
lo stesso sorgente corrente dell’audit precedente:

| Misura | Tag v0.17.0 | Prima dell’ultimo lavoro tabelle, b75dec5cc | Working tree |
| --- | ---: | ---: | ---: |
| Identificatori di classe distinti in `dist/cirth.css` | 24 | 34 | 41 |
| `dist/cirth.min.css`, gzip livello 9 | 17.395 B | 19.899 B | 21.425 B |

I conteggi comprendono helper e guardie; non sono un conteggio di componenti.
L’aumento totale di 17 identificatori include `actions`, `badge`, `breadcrumb`,
`card`, `compact`, `error`, `notice`, `numeric`, `selectable`, `selection`,
`sort`, `sortable`, `sticky-header`, `success`, `table-frame`, `toolbar`,
`warning`. Nessuna classe del tag è scomparsa dal build default corrente.
Le cinque classi dei modificatori dei pulsanti erano già presenti nel tag.
Non tutta la crescita di byte è causata dalle classi: cambiano anche default,
accessibilità, geometria, superfici e selettori nativi.

La base mantiene valore senza classi: elementi, form, controlli, disclosure,
dialog, tabelle e stati nativi ricevono già trattamento. Il rischio osservato
è l’allargamento del vocabolario opzionale e del numero di decisioni richieste
per ogni composizione applicativa. “Opzionale” non rende nullo il costo di
apprendimento, interazione, documentazione e download.

## Inventario completo e valutazione

La tabella copre tutti i 41 identificatori del build default corrente.
Le valutazioni descrivono il perimetro selezionato sopra; non sono
deprecazioni operative o rimozioni già presenti nel CSS.

| Classi | Risultato della revisione |
| --- | --- |
| `.no-cirth`, `.sr-only`, `.sr-only-focusable`, `.no-print`, `.print-only` | Helper con obiettivi distinti e comprensibili. Non sostituire il testo accessibile con `hidden` o ARIA aggiunta per ottenere un effetto visivo. `.sr-only-focusable` estende la utility per il caso focusable; si può riesaminare un uso autonomo per gli skip link, senza eliminare la distinzione tra nascondere testo e rivelare controlli al focus |
| `.container`, `.container-fluid` | Due politiche di larghezza reali. Mantenibili nel piccolo strato di layout; non richiedere container ovunque per stilizzare gli elementi |
| `.grid`, `.row` | Contratti distinti: griglia con colonne allineate, oppure righe flessibili che riempiono ogni linea. Non duplicati solo perché entrambi possono mostrare colonne |
| `.overflow-auto` | Utility che definisce una regione scorrevole; nome accessibile e raggiungibilità restano responsabilità del markup. Non equivale a un tipo semantico di tabella e non va applicata automaticamente a qualunque contenitore |
| `.breakout` | Conservare il caso limitato al container; non ampliare il catalogo con ulteriori varianti geometriche |
| `.full-line`, `.truncate` | Conservare: utility piccole per bisogni frequenti, senza equivalente HTML nativo; la brevità del CSS sostitutivo non prova che siano superflue |
| `.group`, `.actions` | Unione visiva e comandi separati: non intercambiabili. Dare buoni default ai contesti nativi riconoscibili per ridurre gli opt-in abituali |
| `.toolbar` | Conservare come piccola primitiva start/end; eliminare la normalizzazione speciale di form, label, campi e select e il clipping del valore |
| `.card`, `.badge`, `.notice` | Presentazioni che HTML non nomina. `.card` consente di mantenere l’elemento corretto invece di scegliere `article` per la cornice; badge e notice non vanno ottenuti usando impropriamente `mark`, `small`, `blockquote` o `role=alert` |
| `.breadcrumb` | Identifica un tipo di navigazione senza vincolare il nome accessibile all’inglese. Mantenere l’opt-in finché HTML non ne identifica il tipo; `aria-current` identifica lo stato corrente, non tutto il componente |
| `.dropdown`, `.segmented` | Varianti facoltative di strutture native, non nuovi comportamenti. Utili come pattern, ma da giustificare nel perimetro del prodotto anziché aggiungerne sistematicamente altri |
| `.close` | Identifica il controllo di chiusura senza inferirlo dalla traduzione del nome; non è duplicato da un attributo semantico equivalente già usato dal framework |
| `.secondary`, `.danger`, `.outline`, `.contrast`, `.ghost` | Conservare in questo intervento; eventuali riduzioni richiedono confronti dei casi d’uso e del CSS ripetuto evitato, non il solo desiderio di un catalogo più piccolo |
| `.success`, `.warning`, `.error` | Famiglie di stato condivise da badge e notice. Non inferibili dal testo né equivalenti a `aria-live` o `role=alert`; non aggiungere alias per componente |
| `.striped`, `.compact` | Scelte di presentazione locale delle tabelle, senza duplicazione dello stato HTML |
| `.controls` | Eliminare con migrazione breaking, scegliendo il default nativo per controlli diretti; nessuna rimozione già effettuata |
| `.sort`, `.sortable`, `.selection`, `.selectable` | Confermati i doppi opt-in del primo audit: mantenere il punto locale che identifica l’intenzione, rimuovere il gate esterno dopo verifica della cascade |
| `.sticky-header` | Eliminare dal nucleo inedito e tenere l’eventuale enhancement in una ricetta applicativa verificata; fallback nativo non sticky |
| `.table-frame`, `.numeric` | Eliminare il frame inedito, conservare `.numeric` come intenzione locale indipendente e usare la card canonica |

La policy protegge sia la base nativa sia le utility e le scelte HTML-only
utili. Il catalogo dei pulsanti resta invariato; la riduzione selezionata
riguarda duplicazioni, pattern contestuali e un default nativo sostitutivo.
Il codice delle rimozioni rimane lavoro distinto con accettazione renderizzata.

## Anche un build senza classi può accoppiare troppo semantica e stile

Ridurre il numero di classi non è l’unico controllo utile.

- In [_config.scss](../src/_config.scss) il classless usa
  `[role="group"]:not(fieldset)` come trigger del gruppo unito. La prova con
  due pulsanti conferma che un `div role="group"` assume flex e angoli
  adiacenti quadrati; il normale div resta block con angoli a 6px. Il ruolo
  comunica una relazione, non una richiesta di saldare visivamente i controlli.
- [_group.scss](../src/components/_group.scss) usa anche `[role="search"]`
  come trigger visivo in ogni build. La documentazione deve distinguere
  un landmark di ricerca dal pattern di input e pulsante uniti.
- [_modal.scss](../src/components/_modal.scss) usa `[rel="prev"]` come
  ingresso alternativo al controllo di chiusura. È un segnale di accoppiamento
  da riesaminare: nel codice “previous” viene usato per un trattamento diverso.

Questi percorsi sono storici; eliminarli senza spec e migrazione romperebbe
contratti esistenti. Non propongo di aggiungere ruoli, attributi o tag impropri
per far scendere il conteggio delle classi. Un opt-in visivo esplicito può
proteggere meglio la semantica.

## Direzione consigliata

1. Definire il nucleo come buoni default per HTML nativo, stati nativi e
   pochissime primitive di composizione. Non promettere di coprire ogni
   widget applicativo con una nuova variante.
2. Fare funzionare bene i casi riconoscibili senza classi aggiuntive:
   footer di soli comandi, controlli diretti nelle celle, corpo tabella della
   card. Valutare ogni inferenza con confini precisi e contenuti misti.
3. Conservare actions/group distinti e una toolbar piccola; consolidare la
   composizione canonica con le bande della card e rimuovere i gate
   sort/selection ridondanti.
4. Mettere un pattern nelle ricette finché non dimostra un bisogno generale.
   Una piccola regola CSS applicativa è compatibile con il progetto.
   Non servono subito nuovi build, sottopacchetti o altri flag di configurazione.
5. Preservare utility e trattamenti utili; valutare eventuali cambiamenti
   ai pulsanti su casi d’uso concreti. Riesaminare separatamente gli
   accoppiamenti ARIA/stile. Correggere anche
   la guida Button:
   introduce ancora le azioni come paragrafo o `.row` e poi raccomanda
   `.actions`, mentre la guida Actions scoraggia il paragrafo.

Il controllo pratico per una nuova classe è: se non entra nel nucleo, quale
problema ricorrente resta irrisolto per i consumatori di Cirth? “Il CSS sa
riconoscere il selettore” e “HTML non ha un tag” non bastano a rispondere.

## Verifiche e limiti

I sorgenti `src/` coincidono con quelli dell’audit precedente: confrontati
mediante manifest SHA-256 prima delle prove. Artefatto corrente isolato:
`dist/cirth.min.css`, SHA-256
`173a37b8661b90513451a7e46a4178365dbddb3da27dacccc796a11ffeb6270c`.
Il tag locale v0.17.0 è stato ricompilato con `npm run build`, exit 0, e
analizzato con PostCSS e selector parser. Le 12 varianti dei pulsanti sono
contate nella documentazione corrente, non dedotte dal solo nome delle classi.

Prove locali del 14 novembre: Chromium 149.0.7827.55, Firefox 151.0,
WebKit 26.5, Playwright 1.61.1, Node 24.18.0. Verificati larghezze, gap,
angoli, crescita dei figli, default del footer dialog e trigger classless.
Non ripetuti: intera suite behavior, regressione visuale, screen reader,
contrasto di ogni variante o l’intera matrice dei componenti.

Il presente audit verifica il ruolo dei selettori nel sorgente; le decisioni
di rimozione, consolidamento e default sono ora specificate nel piano Draft
e richiedono verifica prima di cambiare l’artefatto pubblicato.

Evidenze temporanee in
`/private/tmp/cirth-api-audit-zvh7yoti/general-api-probes.{cjs,json}`;
ricompilazione del tag in `/private/tmp/cirth-class-api-v017-rbgd4xtp`.
I numeri e i casi riproducibili sono registrati sopra; i percorsi temporanei
non sono archivi permanenti.
