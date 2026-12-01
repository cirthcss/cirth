# Audit di interazione, card e motion

La verifica indipendente del 18 novembre è nel
[nuovo audit successivo](interaction-and-motion-follow-up-audit.md).
Conserva qui sotto il registro e le conclusioni delle revisioni precedenti.

## Stato dell'implementazione (16 e 17 novembre 2026)

L'audit sotto è del 15 novembre e resta com'era scritto. Il 15 e 16
novembre l'implementazione ha realizzato le quattro spec, ora in stato di
branch implementation non committata sopra `eb8ce232c`:
[native hidden state](../specs/native-hidden-state.md),
[interactive card links](../specs/interactive-card-links.md),
[button-like links](../specs/button-like-links.md),
[choice presentation and motion](../specs/choice-presentation-and-motion.md).
I registri delle prove nelle spec distinguono le misure nuove da quelle di
questo audit.

| ID | Esito |
| --- | --- |
| I1 | Regola unica `[hidden]:not([hidden="until-found" i], embed)` a (0,2,0) alla fine delle utility; invariante in `check:dist` su tutti i build, espansi e minificati. La matrice nuova ha trovato più perdite dell'audit: checkbox, link con `role="button"`, label dopo una checkbox, opzione del segmented, popover aperto, `.actions` dentro `.no-cirth`. Eccezione `[aria-hidden="false"][hidden]` rimossa, con migrazione anche per i build classless. |
| I2 | Switch in colori di sistema senza `forced-color-adjust: none`; quattro stati e focus distinti in Chromium e Firefox emulati. Windows reale non verificato. |
| I3 | Pomello con `translate` come stato e transizione solo con `no-preference`: nessun fotogramma intermedio con reduce, `::before` compreso. Trovato un difetto ulteriore: in Chromium il pomello spento era centrato (13px invece di 3px) per il `place-items` della regola delle marche. Limite registrato: `:dir()` segue l'attributo `dir`, non `direction` impostata solo da CSS. |
| I4 | `a.card[href]` a blocco, ink della card, nessuna decorazione o visited, hover sul bordo, pressione tonale immediata e 1px con `no-preference`; in forced colors `LinkText` a riposo e sotto il puntatore, e nessuna ombra alla pressione perché il motore elimina il gradiente; esclusa da tutte le regole dei link di contesto. |
| I5 | `.button` sui link con il peso del ruolo in ogni regola; nessun peso cambiato nei quattro build; 12 migrazioni fuori da Examples, 11 in Examples invariate. |
| I6 | Pista dipinta dalle label, selezione rialzata con la geometria del controllo Preview/Code originale delle docs (bordo a un pixel dalla pista, raggio della pista meno un pixel, etichette medium; la prima versione, rientrata di 4px con raggio di 1px, leggeva come un riquadro), radio a copertura, legend fuori dalla pista. Soglie di 6rem per opzione resa fino a tre e 6,5rem da quattro, che contano solo le opzioni rese, anche quando `hidden` cambia dopo il primo render; le prime, 4,5/5,5rem, lasciavano sbordare Monthly/Yearly/Lifetime, le seconde, 5,5/6rem, reggevano con il font di macOS ma non con DejaVu Sans, il system-ui di Ubuntu (due righe Invalid nella spec). In un gruppo che può diventare colonna una parola che non entra si spezza dentro l'opzione invece di far coprire alla pista il controllo accanto; con `container-type: normal` le parole restano intere. In `.actions` (non nelle celle di tabella) e `.toolbar` le opzioni riempiono il gruppo; la sovrapposizione di un bordo segue le opzioni rese. Docs Preview/Code e larghezza delle ricette sulla primitiva, con sole misure del sito. |
| I7 | Uscita asimmetrica del segmented, icone sole/luna con dissolvenza solo in `no-preference`, cambio di schema senza palette che resta indietro, nessuna animazione al primo render (corretto anche il marcatore dell'indice). Pillola condivisa: prototipo non valido al floor, resta la transizione per opzione. |
| D1 | Overview larga solo su `/docs/`: titolo e frase alla misura e al bordo di `/reference/`, sei `a.card` in `.grid` a tre colonne, altezze uguali da due colonne, CTA in fondo. |
| D2 | Lette per intero le 53 guide, Upgrading, Contributions, Markup comparison e 404 dal revisore editoriale; correzioni applicate e verificate (registro in [documentation-review](documentation-review.md)). |
| T1 | `check:size` è un report: byte minificati, gzip -9, Brotli q11; esce con 1 solo se non può misurare. Self-test in `check:tooling`. |

Revisori invocati: `cirth-css-reviewer` (P0, L1, L2, L3, L4, L5),
`cirth-a11y-reviewer` (P0, L1, L2), `cirth-ux-reviewer` (P0, L1, L2, L3, L4, L5),
`cirth-editorial-reviewer` (G1, G2, U1, E1, L3, L4, L5). Il primo tentativo di P0
per CSS e UX e di L1 per tutti e tre si è interrotto per limite di sessione
senza consegnare nulla ed è stato rilanciato da capo; L4 si è interrotto
per lo stesso motivo e L5 per uno stallo di rete; entrambi sono stati
ripresi dal punto in cui erano. Prove manuali non
eseguite: lettori di schermo, Windows con tema a contrasto e Segoe UI,
zoom reale al 400%, touch, find-in-page su until-found, motori del floor,
reduced motion dalle impostazioni di sistema, anteprima di stampa reale, la
suite in CI su Ubuntu.

Rilievi UX L2 riaperti:

- Spazio vuoto di un segmented in una riga flex (n. 2): in L2 non adottato,
  riaperto in L3 con le misure (138px vuoti prima di Export a 1440px) e
  risolto per `.actions` e `.toolbar`, dove le opzioni riempiono il gruppo;
  nelle altre righe flex le opzioni mantengono la loro larghezza. Resta non
  adottato un gruppo largo quanto le sue opzioni in `.actions`, perché non
  diventerebbe mai colonna; l'override `container-type: normal` lo offre a
  chi lo vuole.
- Pressione della card con `background-image` (n. 4): resta, motivazione
  confermata in L3. Le regole d'autore unlayered vincono comunque su
  `@layer cirth`, e un `background-color` d'autore resta visibile sotto il
  velo tonale.

## Audit del 15 novembre (storico)

15 novembre 2026. **Audit e contratti Draft; nessun cambiamento alla
libreria implementato in questo intervento.** Questa revisione segue
`documentation-review.md` e lo stato della rifinitura del 15 novembre.
Le nuove indicazioni del maintainer sostituiscono le preferenze precedenti
sulla larghezza dell'overview e sul ruolo bloccante di `check:size`.
Examples e la sua pagina Coming soon restano invariati.

Il prompt per Claude con i quattro revisori (`docs/interaction-and-motion-implementation-prompt.md`, non nel repository)
coordina l'implementazione di questo audit, incluse le quattro spec e la
conversione del report delle dimensioni. Le review non sono state avviate
dalla preparazione del prompt.

## Esito

La direzione proposta è coerente con Cirth: rendere complete due primitive
esistenti, `.card` e `.segmented`; aggiungere una sola utility di
presentazione, `.button` sui link nativi; applicare motion ai controlli
esistenti senza classi `.animated`, varianti decorative o runtime JS.

Prima del lavoro estetico vanno corretti tre difetti riprodotti: elementi
con `hidden` che restano visibili, switch senza indicazione di stato in
forced colors e movimento del pomello nonostante reduced motion. Sono
problemi del contratto nativo della libreria, non requisiti da scaricare
sui singoli esempi o da coprire con CSS delle docs.

## Perimetro e prove

Sorgenti esaminati: card, link, button, segmented, checkbox/radio/switch,
hidden, reduced motion, token e motion esistente; overview, strumenti
dell'explorer, header e registro editoriale. Non è una nuova lettura
integrale delle 53 guide o delle 72 pagine modificate nell'altro intervento.

Baseline: working tree sopra `b75dec5cc80052c0e62ccc06380032ea6e25f505`,
pacchetto 0.17.0. Copia isolata in
`/private/tmp/cirth-interaction-audit-5n581t04/work`: include modifiche e
file nuovi necessari; gli SCSS dopo la build risultano identici al working
tree. Il processo di audit preesistente non è stato interrotto.

Artefatto principale: `dist/cirth.min.css`, SHA-256
`6bf30e500720b0962bc4bc2964f39cd714fa6d448e1746a70f004b0068076689`.
Gli hash degli altri tre build, i valori osservati e le versioni sono in
`docs/audits/2026-11-15-interaction/results.json` (prova locale, non nel repository).

Browser: Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5 tramite
Playwright. Sono misure su fixture locali del CSS distribuito compilato
dallo snapshot, non un test con screen reader o su Windows High Contrast.

| ID | Priorità | Risultato | Decisione proposta |
| --- | --- | --- | --- |
| I1 | Alta | `hidden` perde contro regole dei componenti e degli input. Il problema è più ampio della lista ereditata. | Ripristinare il contratto nativo in tutti i build, con test di cascade e dei casi `until-found`. |
| I2 | Alta | Il pomello dello switch sparisce in forced colors emulati in Chromium e Firefox. | Contrasto e forma del pomello con colori di sistema; niente workaround obbligatorio nelle docs. |
| I3 | Alta | Il pomello continua ad animare `margin-left` per 100 ms con reduced motion nei tre motori. | Correggere il comportamento prima di aggiungere nuove transizioni. |
| I4 | Media | `a.card[href]` resta inline fuori da una grid e viene sottolineato all'hover; manca un contratto interattivo proprio. | Completare `.card` sul link nativo, senza una nuova classe di interattività. |
| I5 | Media | Il trattamento button dipende anche da `[role="button"]`; 23 occorrenze di anchor con quel ruolo nei sorgenti esaminati. | Aggiungere `a.button[href]` e migrare i link di navigazione nel perimetro, mantenendo il ruolo link. |
| I6 | Media | `.segmented` è un gruppo con bordi uniti, radio visibili e selezione in accento; Preview/Code ha una pista recessed e una selezione raised. | Unificare l'aspetto nella primitiva della libreria e riusarla nelle docs. |
| I7 | Media | Esistono motion su button, overlay e switch, ma manca una grammatica completa per scelta, icone e indicazione dello stato. | Rifinire i default con motion mirato e coerente, senza animare indiscriminatamente tutta la pagina. |
| D1 | Richiesta | L'overview riserva ancora la colonna del TOC e non ha il trattamento Learn more richiesto. | Espandere solo questa pagina, uniformare le card e aggiungere una CTA testuale dentro ogni link. |
| D2 | Da completare | Le guide sono state campionate; Upgrading è stata esclusa; tre pagine hanno avuto solo la lettura del principale. | Completare la review editoriale indipendente senza riscrivere prove e fatti storici. |
| T1 | Richiesta | `check:size` usa ancora budget e codice di uscita bloccante. | Convertirlo in report informativo. La dimensione non blocca questo lavoro. |

## Difetti nativi da correggere

### Hidden

Fixture con 21 casi per ciascuno dei quattro build, nei tre motori:

- Classi abilitate, scoped e non: restano renderizzati `.actions`, `.badge`,
  `.group`, `[role="search"]`, radio, switch e `fieldset.segmented` nascosti.
- Classless, scoped e non: restano renderizzati `[role="group"]`,
  `[role="search"]`, radio e switch nascosti.
- Il caso ordinario `hidden="until-found"` mantiene `content-visibility:
  hidden`; la grafia `UNTIL-FOUND` viene invece forzata a `display: none`.
- Esiste una regola esplicita per `[aria-hidden="false"][hidden]`, che
  rimette il box nel layout e lo ritaglia. Va valutata come comportamento
  legacy da migrare, non come motivo per indebolire `hidden` ovunque.

Fonti: [`misc`](../src/content/_misc.scss),
[`accessibility`](../src/utilities/_accessibility.scss),
[`modules`](../src/_modules.scss). Il problema nasce da ordine e peso delle
regole `display`, non dall'assenza dell'attributo nei campioni.

Il fix deve mantenere non renderizzato e non raggiungibile da tastiera un
elemento nello stato hidden ordinario. Non deve aggiungere un'utility
`.force-hidden`, usare ARIA per la sola presentazione o inserire regole
unlayered con `!important`. Deve preservare la rivelazione nativa di
`until-found`, compreso il matching del valore senza distinzione di caso.
Il metodo concreto di cascade va scelto con la matrice di regressione;
una correzione limitata ai soli cinque selettori ereditati è insufficiente.

Lo [standard HTML](https://html.spec.whatwg.org/multipage/interaction.html#the-hidden-attribute)
distingue i due stati e descrive il rischio di sovrascriverli via CSS.

### Switch: forced colors e reduced motion

In Chromium il fondo della traccia e quello del pomello diventano entrambi
`rgb(255, 255, 255)`; il pomello ha bordo nullo e ombra rimossa. Lo stato
non si legge più dalla sua posizione. In Firefox la traccia è trasparente
sul canvas chiaro e il pomello bianco. La
cattura Chromium (`docs/audits/2026-11-15-interaction/chromium-forced.png`, locale)
mostra il caso emulato esaminato. WebKit dichiara la media query attiva,
ma questa emulazione conserva colori d'autore: non prova la resa reale con
colori di sistema. Resta necessaria una verifica di sistema operativo.

Con `prefers-reduced-motion: reduce`, nei tre motori si osservano durata
`0.1s`, un frame intermedio e una CSS transition su `margin-left`. Non è
soltanto un valore di stile inutilizzato. La regola specifica sullo
`::before` dello switch prevale sul reset generale.

Il nuovo default deve usare un pomello distinguibile per forma e contrasto,
rispettare RTL e disabilitazione e raggiungere lo stato finale senza
traslazione sotto reduced motion. Fonti:
[`switch`](../src/forms/_checkbox-radio-switch.scss),
[`reduce motion`](../src/utilities/_reduce-motion.scss).
La [media feature](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
comunica la preferenza per ridurre o sostituire il movimento non essenziale.

## Card e overview

### Card-link come completamento di `.card`

Un `<a href>` è già interattivo: alla libreria manca la presentazione
corretta, non un listener che lo renda cliccabile. Raccomando
`<a class="card" href="…">`, senza `.interactive`, ruoli aggiunti o
click handler sul contenitore.

Il contratto deve includere display a blocco fuori dalle grid, colori del
contenuto, assenza di underline su titolo/testo/CTA anche durante hover e
focus, focus esterno immediato e feedback di superficie/bordo. Il link
conserva Enter, menu contestuale, apertura in nuova scheda e URL. Il
trattamento visited va verificato anche quando `.card` è sull'anchor:
oggi l'eccezione considera soprattutto un link che contiene una card.

Una card non interattiva non riceve hover, cursore o animazioni da pulsante.
La card-link non contiene altri link, button o controlli. Una card con più
azioni mantiene invece link e comandi al suo interno. La libreria non
uniforma l'altezza di tutte le card del sito e non genera la stringa Learn
more con CSS. Spec: [Interactive card links](../specs/interactive-card-links.md).

### Nuova composizione dell'overview

La preferenza precedente di tenere la misura di lettura invariata sulla
landing è superata. La sola overview occupa anche lo spazio del TOC, con
una misura adatta alla griglia di card. Le altre pagine mantengono la
colonna del testo e il loro indice. Nessun ritorno alle sezioni tutorial
o alle liste sotto le sei destinazioni.

Le sei card devono avere altezza uguale nell'intera griglia, non soltanto
all'interno di ciascuna riga. La CTA `Learn more →` si allinea in basso.
È uno span nello stesso link della card, non un secondo link annidato.
Le destinazioni e i nomi accessibili distinguono le card; la ripetizione
della CTA non deve renderle sei link annunciati soltanto come Learn more.

Usare contenuto reale, testo ingrandito e traduzioni lunghe come casi:
altezza uniforme non significa altezza fissa, ellissi sulle descrizioni
o testo tagliato. Il layout appartiene alle docs; `.card` fornisce soltanto
la primitiva. Il CSS locale deve evitare di mantenere una seconda copia
di superficie, bordi, hover e focus della card della libreria.

## Link con aspetto da button

Raccomando una sola classe, `.button`, limitata al link nativo con href.
Esempi di bisogno nel repository: navigare verso creazione di un record,
aprire un piano/prezzo e iniziare installazione o consultazione. La scansione
ha trovato 23 occorrenze `<a role="button">` in demo, pagine e include
correnti; alcune appartengono a Examples, che resta congelato.

`role="button"` non è scorretto in assoluto. È scorretto usarlo soltanto
per ottenere un aspetto quando il controllo continua a navigare. Una vera
azione usa preferibilmente `<button>`; un widget custom con ruolo button
richiede il comportamento da button. Riferimenti:
[APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/),
[APG Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/).

La nuova utility evita CSS ripetitivo e preserva la semantica: è un caso
giustificato di API piccola, non l'inizio di una famiglia `.btn-*`. Deve
riusare le varianti già esistenti senza cambiare tutti gli anchor o
trasformare `.group`, `.row` e `.actions` in sinonimi di button.

Non basta modificare il selettore base: il ruolo ricorre in 14 file SCSS,
fra cui layout, nav, group, link, loading, flow, stampa e temi. La migrazione
va verificata per responsabilità, senza una sostituzione testuale globale.
Un link non acquisisce `disabled` nativo, né diventa disabilitato perché
sta in un `fieldset disabled`. Un link continua a navigare con Enter e
conserva il comportamento del browser su Space; non va presentato come un
button che promette l'attivazione anche con Space.
Spec: [Button-like links](../specs/button-like-links.md).

## Segmented e motion come sistema

### Un solo aspetto di base

Raccomando di portare in `.segmented` la grammatica di Preview/Code:
pista recessed continua, padding interno, opzioni senza divisori uniti e
selezione raised con bordo e testo forte. I radio restano nativi ma possono
essere nascosti solo visivamente dentro l'area della label; la selezione
deve rimanere evidente anche senza colore. Mantenere legend, valori, frecce,
disabled, focus e dimensioni minime del contratto della libreria.

Le docs devono poi usare `.segmented` e togliere la seconda implementazione
dell'aspetto. Non copiare automaticamente le misure compatte dello strumento
nelle form: la libreria ha già un minimo dichiarato di 44px per opzione.
La revisione sostituisce esplicitamente le clausole su radio visibile,
accento pieno e divisori, non elimina gli stati nativi.

### Motion proposto

| Elemento | Movimento utile | Limite |
| --- | --- | --- |
| Switch | Traslazione del pomello, accompagnata dal cambio della traccia | Usare transform invece di margin; stato finale immediato con reduce. |
| Segmented | Entrata/uscita breve della superficie selezionata, continuità del feedback tra opzioni | Nessun runtime JS della libreria o geometria basata su numeri di label fissi. |
| Icone sole/luna delle docs | Dissolvenza e piccola variazione di scala o orientamento, in uno spazio stabile | Evitare il cambio secco tramite display; nessuna rotazione continua o effetto sulla leggibilità del testo. |
| Card-link | Variazione di bordo e superficie; pressione minima coerente con i controlli | Nessun salto di layout o zoom dell'intera card; focus immediato. |
| Button e overlay | Conservare e armonizzare il feedback già presente | Non aggiungere un secondo sistema di durate o animazioni d'ingresso a ogni componente. |

Usare inizialmente i token esistenti: fast 100ms per risposte brevi, normal
200ms per transizioni di stato; sono candidati da validare in movimento,
non una promessa di qualità basata sul solo numero. Focus, checked e
pressed restano fonti immediate dello stato. Le animazioni interrotte
ripartono dalla posizione corrente, senza code o attese prima di operare.
Primo render, navigazione e aggiornamento dei dati non devono produrre
animazioni decorative automatiche.

Una pillola unica che scorre fra segmenti di larghezza arbitraria richiede
una prova tecnica nel browser floor corrente: Chromium 123, Firefox 130,
Safari/iOS 18.2. Non adottare implicitamente CSS Anchor Positioning o JS
per prometterla. Il default CSS completo può animare la superficie delle
singole opzioni; una pillola condivisa è un enhancement solo se conserva
parità e fallback con RTL, layout a colonna, font e testi variabili.

Con reduced motion resta lo stato, senza spostamenti o scale. Non animare
tutte le proprietà o l'intera palette della pagina per dare un'impressione
di fluidità: aumenterebbe lavoro di rendering e rischio di contrasto
transitorio. La firma del prodotto è una risposta coerente ai gesti, non
il numero di elementi che si muovono. Spec:
[Choice presentation and motion](../specs/choice-presentation-and-motion.md).

## Punti editoriali e di verifica da chiudere

- Leggere tutte le 53 guide, non soltanto il testo condiviso e Vite.
  Preservare versioni, comandi e prove registrate.
- Includere Upgrading come guida attiva del consumatore, distinguendo la
  prosa corrente e la sezione Next release dai fatti delle migrazioni
  storiche. L'esclusione precedente dell'intero file era troppo ampia.
- Affidare a review indipendente anche Contributions, Markup comparison e
  404, preservando procedura, risultati del confronto e termini d'uso.
- Eseguire screen reader, zoom reale 400%, Windows High Contrast, touch e
  scrollbar non overlay quando disponibili. I controlli di viewport e AX
  restano utili ma non equivalenti a queste prove.

Il completamento di queste verifiche non richiede di rimettere in discussione
il tono editoriale già scelto o di riscrivere i testi corretti per creare
un altro stile.

## Dimensioni: richiesta aggiornata del maintainer

`check:size` diventa **informativo**, non un guard sul budget. Riportare
dimensione del CSS minificato non compresso, gzip con livello dichiarato e
Brotli con qualità dichiarata per i bundle del manifest. Non chiedere di
alzare un numero per consentire una modifica e non fallire se manca un
budget per una nuova entry del manifest.

Il superamento di una soglia o un aumento di dimensione deve uscire con
codice 0, senza far fallire CI, preparazione della release o build. Un
artefatto previsto ma assente/illeggibile o una compressione fallita resta
un errore operativo: non fabbricare un dato né nascondere l'errore.
Allineare script, test, messaggi e documentazione che parlano di gate o
budget. Non è una modifica ai guard di pubblicazione.

La baseline misurata prima di questa decisione produceva exit 1 per
16.321/16.524 B gzip nei classless contro soglie di 16.300/16.500 B.
Sono dati storici della misurazione, **non blocchi al piano**. Lo script
del report informativo non è stato ancora implementato da questo audit.

## Ordine di implementazione consigliato

1. Convertire `check:size` in report informativo; correggere hidden, forced
   colors e reduced motion con regressioni mirate.
2. Implementare i contratti Draft di card-link e link-button. Migrare la
   sola documentazione nel perimetro, conservando Examples.
3. Aggiornare l'overview: larghezza, card uguali e Learn more, usando la
   primitiva della libreria.
4. Portare il nuovo aspetto in `.segmented`, riusarlo nell'explorer e
   verificare gli stati nativi prima di introdurre il motion aggiuntivo.
5. Rifinire movimento e icone, valutando anche tempi intermedi e interruzioni.
   Completare copertura editoriale e prove manuali mancanti.

Per l'implementazione servono lint/build/check:dist, suite mirate per i
contratti toccati e il confine delle demo, parità scoped/classless/preset,
confronti visuali e valutazione dei movimenti. Le baseline non vanno
aggiornate o pubblicate automaticamente. Le spec restano Draft fino al
relativo lavoro e alle sue prove.

## Registro delle prove di questo audit

| Prova | Esito | Stato |
| --- | --- | --- |
| `npm run lint && npm run build && npm run check:dist` nello snapshot isolato | Exit 0, SCSS identici al working tree | Verified |
| `npm run check:size` prima della nuova politica richiesta | Exit 1; valori sopra riportati | Verified, comportamento da rendere informativo |
| Probe sui quattro build, 21 casi hidden, tre motori | Leakage e differenza di caso until-found riprodotti; JSON completo conservato | Verified |
| Probe switch con reduced motion | Animazione CSS di 100 ms presente nei tre motori, con frame intermedio | Verified |
| Probe card-link | Inline fuori da grid, underline all'hover nei tre motori | Verified |
| Forced colors su Chromium/Firefox | Perdita della distinzione del pomello nella fixture emulata; cattura Chromium esaminata | Verified, solo emulazione |
| Forced colors su WebKit come prova di colori di sistema | La media query attiva non produce il repaint atteso; non prova la resa del sistema | Invalid per questa conclusione |
| Primo lancio browser dentro sandbox | Arresto MachPort prima della prova; rilancio autorizzato fuori sandbox riuscito | Invalid come misura del CSS |
| Copertura editoriale e test precedenti riportati dal principale Claude | Consultato il registro corrente; non rieseguite le suite complete | Reported |
| Qualità del motion e dei nuovi trattamenti proposti | Nessuna implementazione/prova animata dei Draft in questo audit | Non verificata |

Script riproducibile e istruzioni:
`docs/audits/2026-11-15-interaction/README.md` (evidenza locale, non nel repository).
