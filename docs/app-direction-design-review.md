# Revisione completa: estetica, motion e direzione web app

1 dicembre 2026. Revisione dello stato non committato sopra `eb8ce232c`
(`dist/cirth.min.css` `f32d8009…`, package 0.17.0), dopo il lavoro su
interazioni e motion del 15-18 novembre e l'[audit successivo](interaction-and-motion-follow-up-audit.md).
Nessuna modifica a libreria, docs o baseline. Catture, misure e lo
strumento che le produce sono in
[`audits/2026-12-01-design-review/`](audits/2026-12-01-design-review/).

Aggiornamento dello stesso giorno: il catalogo Recipes e le pagine delle
singole ricette sono stati rimossi; le pagine Recipes ed Examples mostrano un
avviso "Coming soon". Le catture delle ricette qui citate restano come prova
dello stato precedente.

## Esito

Le due impressioni del maintainer sono corrette, e hanno cause precise.

1. **Il motion esiste nel codice ma non si vede.** Dialog, popover e
   dropdown entrano con una dissolvenza, 4px di spostamento e `scale(0.99)`;
   i controlli cambiano solo colore; una sola durata (200ms ease-out) vale
   per tutto. È stato progettato come "minimo indispensabile", non come un
   sistema con uno scopo.
2. **L'estetica è piatta per scelta.** Le ombre di bottoni, hover e thumb
   dello switch sono azzerate esplicitamente in entrambi gli schemi, le card
   hanno un filo di contatto al 6%, i campi nessuna ombra; i tre
   `linear-gradient` della libreria sono riempimenti pieni, non luce.
3. **La libreria è tarata per leggere, non per lavorare.** Testo a 16px,
   controlli di 44px, righe di tabella di 49px, contenitore di 960px, un
   sistema di spaziatura a capitoli e sezioni: una schermata da tool interno
   sembra un modulo dentro un documento.

Il lavoro di novembre ha prodotto soprattutto correttezza (stato `hidden`,
semantica di card e link, test, registri delle prove), quasi nulla di
visibile. La causa di processo è che nessuno ha mai fissato un obiettivo
visivo: le revisioni hanno verificato contratti, accessibilità e casi limite
contro le regole di Cirth stesso, mai la qualità contro il mercato.

Raccomando di adottare la direzione web app e di affrontarla in quest'ordine:
prima un obiettivo visivo approvato dal maintainer, poi le spec.

## 1. Il lavoro di novembre, rivisto

| Area | Cosa è stato fatto | Valore visibile | Giudizio |
| --- | --- | --- | --- |
| Stato `hidden` | Una regola a (0,2,0), invariante in `check:dist`, 38 casi di test | Nessuno, per natura | Utile e corretto; aperto F2 (`embed[hidden].card`) |
| Card come link, `.button` sui link | Semantica nativa, pesi dei selettori allineati, migrazione di 12 ancore | Basso | Corretto, piccolo |
| Switch | `translate`, reduced motion, colori di sistema | Nullo (stessa resa) | Correttezza |
| `.segmented` | Riscritto in cinque round di revisione: soglie, conteggio delle opzioni, parole spezzate, riempimento nelle righe | Medio, ma l'aspetto è stato corretto dal maintainer a posteriori | Sproporzione fra sforzo sui casi limite e qualità visiva; aperto F1 (`aria-invalid` invisibile) |
| Motion | Dissolvenza della scelta del segmented, icone del tema, nessuna animazione al primo render | Quasi nullo | Insufficiente rispetto alla richiesta |
| Overview `/docs/` | Sei card-link in griglia | Medio | Corretto; aperto F3 (altezze su mobile) |
| Processo | Revisori CSS, a11y, UX ed editoriale in cinque round, registri con hash e catture | Nessuno per l'utente | Costo alto, rivolto a dimostrare la correttezza, non a migliorare la resa |

Cosa ha funzionato: la disciplina su stati nativi, accessibilità, forced
colors, reduced motion e test resta un patrimonio, e tornerà utile quando
profondità e motion diventeranno più ricchi, perché è la parte che di solito
si rompe.

## 2. Motion: inventario

Tutto ciò che si muove oggi nella build di default (sorgenti in `src/`,
fotogrammi in [`current/`](audits/2026-12-01-design-review/current/)):

| Componente | Cosa anima | Ampiezza | Durata e curva |
| --- | --- | --- | --- |
| Dialog | Opacità del backdrop e del pannello, `translateY` | 4px | 200ms ease-out; uscita animata solo in Chromium (`overlay`), istantanea altrove |
| Popover, dropdown | Opacità, `translateY`, `scale` | 4px, 0.99 | 200ms ease-out |
| Accordion | Altezza via `::details-content` (solo dove esiste), rotazione del chevron | Altezza piena | 200ms ease-out |
| Bottoni, campi, link | Colori di fondo, bordo e testo; pressione di 1px | 1px | 200ms ease-out |
| Switch | Posizione del pomello | Pista | 200ms ease-out |
| Segmented | Dissolvenza della scelta che esce | Nessuna | 200ms, curva propria |
| Card come link | Colore del bordo, pressione di 1px | 1px | 200ms ease-out |
| Progress | Larghezza della barra; animazione indeterminata in ciclo | Fino al valore | 200ms ease-out per la larghezza |

![Apertura del dialog a 0, 50, 100, 150 e 200ms](audits/2026-12-01-design-review/current/motion-dialog-strip.png)

Diagnosi:

- **Ampiezze sotto la soglia di percezione.** 4px e `scale(0.99)` su un
  pannello di 400px non si vedono: l'apertura è una dissolvenza pura.
- **Un solo token per tutto.** `--cirth-transition` (200ms, ease-out) vale
  per la rotazione di un chevron di 8px come per un dialog: niente durate per
  dimensione, niente curve diverse per entrata (decelerata) e uscita
  (accelerata), niente molle (`linear()`).
- **Nessun feedback di stato.** I controlli non reagiscono con profondità o
  forma: nessun sollevamento all'hover, nessuna compressione alla pressione
  oltre 1px, il focus compare senza transizione, niente conferma di
  un'azione (toast, notice che entra).
- **Mancano i pattern che un'app si aspetta:** notifiche che entrano ed
  escono, skeleton di caricamento, indicatore di tab o di navigazione che
  scorre, righe di tabella che reagiscono a hover e selezione, transizioni di
  pagina (`@view-transition`).
- **Reduced motion intesa come assenza.** Con `reduce` si toglie ogni
  transizione; l'approccio corrente è sostituire il movimento con
  dissolvenze brevi, non eliminare il feedback.

## 3. Profondità e luce

![Schermata da tool interno, tema chiaro](audits/2026-12-01-design-review/current/tool-light.png)

| Elemento | Oggi | Fonte |
| --- | --- | --- |
| Bottoni (riposo e hover) | `box-shadow: 0 0 0 transparent`, fondo pieno | `src/theme/_light.scss:156-157`, `_dark.scss:152-153` |
| Campi | `box-shadow: none`, bordo grigio di 1px | `src/forms/_basics.scss:190` |
| Pomello dello switch | Ombra azzerata | `_light.scss:181`, `_dark.scss:175` |
| Card | Un solo strato di contatto, 1px di sfocatura al 6% | `src/helpers/_functions.scss`, `raised-shadow` |
| Overlay (popover, dialog) | Due strati (contatto e ambiente) e un riflesso in alto nel tema scuro | `shadow()` nello stesso file |
| Gradienti | Tre, tutti riempimenti pieni (`linear-gradient(color 0 0)`) | `_button.scss`, `_card.scss`, `_progress.scss` |
| Superfici | Passi piatti di luminosità in oklch (`recessed`, `raised`, `overlay`) | `_light.scss`, `_dark.scss` |

Gli overlay sono l'unica cosa con profondità, ed è la base giusta: due
strati, una sorgente di luce dall'alto. Il resto è piatto per scelta,
coerente con la linea "superfici e bordi" delle spec precedenti
(`specs/surface-and-edge-model.md`, `specs/surface-depth.md`), che oggi va
rivista.

Cosa significa "modellare la luce" in una libreria di controlli, con gli
strumenti che Cirth ha già (colori relativi in oklch, token per preset):

- **Una sorgente di luce sola, dall'alto, come sistema.** Ogni superficie
  rialzata riceve un riflesso sul bordo superiore (`inset 0 1px 0` chiaro a
  bassa opacità) e un'ombra sul bordo inferiore; i campi, che sono incavati,
  il contrario (ombra interna in alto).
- **Gradienti che danno volume, non colore.** Un bottone primario va da un
  tono appena più chiaro in alto al colore pieno in basso, ottenuto con
  `oklch(from var(--cirth-primary) calc(l + 0.04) c h)`; le card hanno un
  fondo che schiarisce di pochi punti verso l'alto; il bordo stesso può
  essere un gradiente (più chiaro in alto, più scuro in basso).
- **Elevazione a livelli.** Quattro livelli di ombra stratificata (contatto,
  chiave, ambiente) usati in modo coerente: campo 0, card 1, menu e popover 2,
  dialog 3; l'hover di un elemento interattivo sale di un livello, con una
  transizione.
- **Focus come luce.** Un anello netto più un alone morbido nel colore
  d'accento a bassa opacità.
- **Tema scuro con regole proprie.** Lì la profondità viene dai riflessi e
  dalle superfici più chiare, non dalle ombre, come già fanno gli overlay.
- **Superfici traslucide dove servono.** Barre fisse e menu con
  `backdrop-filter` (sfocatura e saturazione), come oggi il solo backdrop del
  dialog.

Vincoli da tenere: in forced colors ombre e gradienti spariscono, quindi i
bordi devono restare; in stampa vanno tolti; il contrasto del testo va
misurato sul punto peggiore del gradiente; il preset Metro, piatto per
identità, deve poter rinunciare a tutto con i token.

Una nota sul colore: l'accento magenta è usato come grande campitura piena
(bottone primario, checkbox, indicatori). Su superfici piatte pesa molto; con
volume e luce pesa meno, ma va valutato nell'obiettivo visivo, non deciso qui.

## 4. Editoriale e web app

### Cosa rende la libreria editoriale oggi

| Segnale | Valore | Fonte |
| --- | --- | --- |
| Densità | Testo e celle a 16px, controlli di 44px minimi, righe di tabella di 49px, padding orizzontale dei bottoni di 16px | `src/helpers/_metrics.scss`, `src/theme/_styles.scss` |
| Contenitore | `--cirth-container-max-width: 60rem` (960px), misura da lettura | `_styles.scss:116` |
| Ritmo | Margini fra fratelli per tipo di elemento: sezioni e "capitoli" (`--cirth-flow-chapter`, cinque passi), titoli che aprono sezioni | `src/content/_flow.scss` |
| Spaziatura con wrapper | Un `div` dopo una card non riceve spazio (misurato: 0px): il ritmo conosce solo gli elementi semantici | `_flow.scss`, lista `$flow-block` |
| Tipografia | Display fino a 4rem, scala fino a 3.5rem, famiglia serif fra i token, `figure`, `blockquote` | `src/theme/_foundations.scss`, `src/content/` |
| Demo e ricette | Navigazione di marketing (Product, Features, Pricing, Sign up), pricing, card articolo, FAQ | `docs/src/content/demos/` |
| Layout applicativi | Nessuno: la ricetta "Sidebar" è un elenco verticale in un contenitore centrato | [cattura](audits/2026-12-01-design-review/current/recipe-sidebar-dark.png) |

### Giudizio sulla direzione proposta

Concordo con il maintainer: scegliere la web app. Le ragioni:

- Il valore dichiarato di Cirth ("CSS per l'HTML che scrivi già") è più forte
  dove l'HTML è fatto di `form`, `table`, `dialog`, `details`, `nav`: sono gli
  elementi di un'app, e sono quelli che un backend developer o un agente AI
  scrive senza pensarci.
- Un sito editoriale vive di identità visiva propria; una libreria di default
  lì serve poco, e un agente può dedicarsi interamente all'estetica.
- Tool interni, pannelli di amministrazione e MVP sono il caso in cui
  "abbastanza bello senza progettare" vale di più, e dove oggi Cirth perde
  contro librerie a componenti.

Cosa cambia in concreto (ogni punto è un cambio di default, quindi una spec):

- **Densità da app.** Testo dell'interfaccia a 14px, controlli di 36px,
  righe di tabella di 40px circa; 44px sui dispositivi touch con
  `@media (pointer: coarse)`. WCAG 2.5.8 (AA) chiede 24px; i 44px restano
  dove servono davvero.
- **Spaziatura posseduta dai contenitori.** Una primitiva di pila (gap) per
  le colonne di contenuto, invece del ritmo fra fratelli; il ritmo
  tipografico resta solo dentro un contenitore di testo esplicito.
- **Layout applicativo.** Una primitiva di shell (barra laterale, barra
  superiore, area di lavoro) o almeno una ricetta completa e documentata come
  caso principale; contenitore fluido come default delle schermate.
- **Componenti che un'app si aspetta**, valutati ciascuno con i criteri di
  `AGENTS.md` (default nativo, primitiva esistente, ricetta): tab, notifiche,
  stato vuoto, skeleton, avatar, scorciatoie (`kbd`), paginazione. Alcuni
  restano ricette.
- **Da declassare:** display typography e scala alta fuori dal core, serif,
  ritmo a capitoli, demo e ricette di marketing ed editoriali (pricing, card
  articolo, FAQ), la navigazione di marketing come esempio principale.
- **Da riscrivere:** la sezione "Product direction and API scope" di
  `AGENTS.md`, la homepage e Why Cirth attorno al caso d'uso app.

Rischi da accettare esplicitamente: è un cambio incompatibile per chi usa
0.17 per pagine di testo; cambiano tutte le baseline visuali; i build
classless perdono parte del loro pubblico naturale (documenti scritti a
mano) e vanno ripensati come "form e tabelle senza classi".

## 5. Punti aperti ereditati

Restano validi, indipendentemente dalla nuova direzione:

- F1, F2, F3 dell'[audit successivo](interaction-and-motion-follow-up-audit.md):
  `aria-invalid` invisibile sul segmented, `embed[hidden].card` che dipinge
  la card, altezze delle card dell'overview su mobile.
- Non verificati: CI su Ubuntu, regressione visiva (baseline non
  aggiornate), lettori di schermo, temi a contrasto di Windows, zoom reale al
  400%, touch, find-in-page su `until-found`, browser del floor, reduced
  motion di sistema, stampa reale. Elenco completo nell'[handoff](interaction-and-motion-audit-handoff.md).
- Ambiente: le catture di questa revisione usano un Chromium più recente
  della cache (variabile `CHROMIUM`); i browser di Playwright 1.61.1 sono
  stati reinstallati con `npx playwright install` per le suite.

## 6. Piano consigliato

1. **Decisione del maintainer sulla direzione** (sotto, le domande). Poi
   riscrivere la direzione di prodotto in `AGENTS.md` e una spec quadro
   "app-first", con la migrazione.
2. **Prima l'obiettivo visivo, poi le spec.** Una schermata di riferimento
   da tool interno (shell con barra laterale, toolbar, tabella densa, form,
   dialog aperto, menu aperto, notifica), costruita con token e CSS
   provvisori in due o tre varianti di profondità e luce, chiaro e scuro, con
   le sequenze di movimento. Il maintainer sceglie; la variante scelta
   diventa il criterio di accettazione di tutte le spec successive. Questo
   evita di ripetere il percorso del segmented, corretto a posteriori.
3. **Spec, in quest'ordine:** densità e metriche; profondità e luce
   (elevazione, riflessi, gradienti, focus, tema scuro, preset); sistema di
   motion (token per dimensione, curve di entrata e uscita, pattern per
   overlay, controlli, notifiche, navigazione, reduced motion come
   sostituzione); shell applicativa e pila; declassamento dell'editoriale.
4. **Processo.** Ogni spec visiva porta un prima e dopo approvato dal
   maintainer prima dell'implementazione; il revisore UX giudica contro
   l'obiettivo visivo, non solo contro le regole interne; le prove si
   proporzionano al rischio.
5. **In parallelo, piccoli:** chiudere F1 e F2, decidere F3.

## Domande per il maintainer

1. Confermi la direzione web app, con le conseguenze incompatibili del
   punto 4?
2. Densità: 36px e testo a 14px di default, 44px solo con puntatore
   grossolano, va bene come linea di accessibilità?
3. I build classless restano, ripensati per form e tabelle, o si
   abbandonano?
4. L'accento magenta resta il primario di default?
5. I preset Material, Metro e Plain restano nel perimetro?
6. Le docs perdono le ricette e le demo editoriali e di marketing?
