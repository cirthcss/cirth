# Audit successivo di interazione e motion

18 novembre 2026. Audit dello stato non committato sopra
`eb8ce232cd44a802cbedb18eb310e78584e9e399`, package `0.17.0`.
Letti l'[handoff](interaction-and-motion-audit-handoff.md), il
[precedente audit](interaction-and-motion-review.md), i contratti e i sorgenti
interessati. Nessuna modifica alla libreria, alle demo o alle baseline.

## Esito

La direzione resta coerente con Cirth: card e link conservano la semantica
nativa; le docs riusano `.segmented`; il motion risponde agli stati senza
richiedere una nuova famiglia di classi. Non propongo altre API per risolvere
i rilievi sotto.

Ho trovato due difetti circoscritti e una divergenza dal requisito delle
card. Le suite mirate passano, ma non coprono i due difetti. Nel perimetro
esaminato non ho riprodotto problemi P0 o P1. Questo non equivale a una
validazione completa della libreria o delle modifiche editoriali.

| ID | Priorità | Rilievo | Stato |
| --- | --- | --- | --- |
| F1 | P2 | `.segmented` nasconde il feedback cromatico di `aria-invalid` | Verified, tre motori |
| F2 | P2 | Un `embed[hidden].card` con contenuto valido può dipingere la card | Verified, tre motori; comportamento nativo diverso in Firefox |
| F3 | P3 | Le sei card dell'overview hanno altezze diverse in colonna singola | Verified; eccezione intenzionale, non confermata dal requisito |

P2 indica un difetto da correggere prima di dichiarare completo il relativo
contratto. P3 indica una decisione di presentazione da allineare al requisito.

## F1. La validazione cambia il radio invisibile

Riferimenti: [radio trasparente](../src/forms/_segmented.scss), righe
141–149; superficie selezionata, righe 183–190;
[colori di validazione](../src/forms/_checkbox-radio-switch.scss), righe
340–359; [documentazione](src/pages/forms/checkbox-radio-switch.md), righe
54–55.

Riproduzione: tre gruppi identici con la prima opzione selezionata. Il primo
non ha `aria-invalid`, il secondo ha `aria-invalid="true"`, il terzo
`aria-invalid="false"`. Gli attributi sono sui radio.

In Chromium, Firefox e WebKit l'input riceve il colore corretto, ma ha
`opacity: 0`. La label e il suo `::before`, che disegnano l'opzione, restano
identici nei tre stati:

| Parte visibile, preset Default chiaro | Tutti e tre gli stati |
| --- | --- |
| Testo della label | `oklch(0.223 0.023 132)` |
| Bordo della selezione | `oklch(0.608 0.003 132)` |
| Fondo della selezione | `oklch(0.9978 0.00075 132)` |

Il radio standard di controllo mostra invece il colore di errore. La
[cattura](audits/2026-11-18-follow-up/chromium-normal.png) e i
[valori calcolati](audits/2026-11-18-follow-up/probe-results.json) conservano
il confronto.

**Impatto:** si perde il feedback visivo descritto nella pagina dei controlli.
Non ho rilevato una perdita della semantica ARIA o della validità nativa.
Il colore rosso, da solo, non è un requisito di accessibilità: stato ed errore
devono comunque essere comunicati con il markup opportuno. La
[documentazione MDN di aria-invalid](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid)
spiega la distinzione tra stato, messaggio e presentazione.

**Intervento consigliato:** usare i token esistenti anche sulla parte visibile
del segmented. Definire l'interazione con selezione, disabilitazione e focus;
aggiungere casi per `aria-invalid` e per la validazione nativa dopo il tentativo
di invio. Non aggiungere una classe di errore. Il presente probe dimostra il
caso ARIA, non tutti i casi di validazione nativa.

La casella «validation» già spuntata nella spec non prova questa presentazione:
il contratto cita anche la semantica nativa, mentre i test correnti non
verificano questo confronto visivo. Integrare la prova senza riscrivere il
registro storico.

## F2. L'eccezione per embed non garantisce un box invisibile

Riferimenti: [regole di hidden](../src/utilities/_accessibility.scss), righe
30–52; [padding e bordo della card](../src/components/_card.scss).

La regola finale esclude `embed`. Il commento afferma che il browser disegna
un embed nascosto a dimensioni zero. Il comportamento speciale è previsto
dalle [regole di rendering HTML](https://html.spec.whatwg.org/multipage/rendering.html#hidden-elements):
per `embed[hidden]` il default usa dimensioni zero, anziché `display: none`.
Questo non neutralizza automaticamente padding e bordi aggiunti da Cirth.

Riproduzione: `embed` con `hidden`, classe `card`, tipo `image/svg+xml` e
un SVG locale incorporato in un data URL. Stessa pagina misurata prima e
dopo l'aggiunta di `dist/cirth.min.css`:

| Motore | Senza Cirth | Con Cirth |
| --- | --- | --- |
| Chromium 149.0.7827.55 | 0 × 0 px | 50 × 50 px |
| Firefox 151.0 | 80 × 80 px | 130 × 130 px |
| WebKit 26.5 | 0 × 0 px | 50 × 50 px |

In Chromium e WebKit compare il box della card, con 24px di padding per lato
e bordo da 1px. Firefox espone già il contenuto senza Cirth in questo caso:
non attribuisco alla libreria gli 80px nativi. Cirth vi aggiunge comunque
il proprio ingombro. [Misure prima/dopo](audits/2026-11-18-follow-up/embed-proof-results.json),
[cattura Chromium](audits/2026-11-18-follow-up/chromium-embed-proof.png).

**Impatto:** un elemento dichiarato nascosto può ancora introdurre superficie
e spazio attraverso la presentazione della libreria. Il controllo statico
di `check:dist` esclude `embed` e non rileva questo caso. I test correnti di
hidden non hanno un embed con risorsa valida.

**Intervento consigliato:** garantire che la presentazione di Cirth non
aggiunga ingombro al caso nativo speciale. Valutare esplicitamente l'effetto
su caricamento e rendering prima di sostituire l'eccezione con
`display: none`. Aggiungere risorse valide ai test, verificare i quattro
build e correggere il commento e il perimetro della spec. Nessuna utility
aggiuntiva per nascondere elementi.

La matrice preliminare su embed vuoti è conservata tra le prove, ma non basta
a dimostrare il problema: in Chromium e WebKit restavano a zero. La prova
decisiva è quella successiva con contenuto SVG valido, eseguita sul build
completo. Non estendo automaticamente il suo risultato agli altri build.

## F3. L'uguaglianza delle card ha un'eccezione mobile

Riferimenti: [CSS dell'overview](src/styles/style.css), righe 1808–1830;
[prompt di implementazione](interaction-and-motion-implementation-prompt.md),
righe 143–149.

Il prompt richiede la stessa altezza nell'intera griglia. Il CSS applica
`grid-auto-rows: 1fr` solo da una larghezza del contenuto di 33rem. Il
commento e l'handoff dichiarano esplicitamente questa scelta.

Misure in ordine di documento, uguali nei tre motori:

| Viewport | Altezze delle sei card, px |
| --- | --- |
| 1440px | 203.25, 203.25, 203.25, 203.25, 203.25, 203.25 |
| 390px | 151.25, 203.25, 177.25, 177.25, 203.25, 203.25 |
| 320px | 177.25, 229.25, 203.25, 177.25, 203.25, 203.25 |

Nessun overflow orizzontale alle tre larghezze.
[Desktop](audits/2026-11-18-follow-up/overview-1440.png),
[mobile](audits/2026-11-18-follow-up/overview-390.png).

**Intervento consigliato:** applicare il requisito anche in colonna singola,
senza altezze fisse o tagli del testo. L'altezza naturale su mobile è una
scelta difendibile, ma richiede un'eccezione esplicita al requisito prima di
dichiararlo soddisfatto. Non è un difetto di accessibilità.

## Verifiche indipendenti riuscite

Tutte le prove sono state eseguite in una copia isolata del working tree;
nessun riavvio del dev server o intervento sui processi di altre sessioni.

| Prova | Evidenza nuova |
| --- | --- |
| `npm run lint && npm run build && npm run check:dist` | Verified, exit 0 |
| `npm run docs:build` | Verified, exit 0, 256 pagine e controllo link riuscito |
| Suite hidden, switch, segmented, button-link, card-link | Verified, 265 passati, 3 saltati, 0 falliti; 2 worker, nessun retry |
| Self-test del report dimensioni | Verified, 6 passati; bundle oltre le vecchie soglie non bloccante, errori di misura bloccanti |
| Testo non selezionato del segmented | Verified, quattro preset × due schemi × tre motori; minimo 5.292:1, peso 500 |
| Focus e selezione del segmented in forced colors | Verified, ispezione delle catture Chromium e Firefox emulati: contorni distinti |
| Preview/Code e Copy | Verified, entrambi alti 38px nei tre motori |
| Riproducibilità dei CSS | Verified, i quattro hash minificati coincidono con l'handoff anche dopo la nuova build |

I tre test saltati sono casi forced colors di WebKit. Il controllo di
contrasto riguarda il testo non selezionato su fondo opaco: non certifica
tutti gli stati del componente. L'emulazione non sostituisce Windows reale.

Artefatto principale: `dist/cirth.min.css`, package `0.17.0`, SHA-256
`f32d80095743c643360643d8dc32557eb3ae1c3c931b004870dac18b9f4b1c38`.
Gli altri hash, le versioni dei tre browser, gli script riproducibili e il
log delle suite sono nella [cartella delle prove](audits/2026-11-18-follow-up/README.md).
Il commit di base identifica il contesto, non tutte le modifiche non
committate: il manifest conserva gli hash dei sorgenti copiati.

## Limiti e decisioni ancora aperte

- **Verified:** lo switch con il solo CSS `direction: rtl` non corrisponde
  a `:dir(rtl)` e conserva la traslazione LTR. È un limite già dichiarato
  nell'handoff, non una nuova regressione. Il contratto corrente usa `dir`
  nel markup; un supporto più ampio richiede una decisione esplicita.
- **Reported:** disallineamento con legend visibile, spaziatura nelle righe
  flex generiche, opzioni until-found e override del container restano i
  limiti descritti nell'handoff. Non li promuovo a nuove verifiche.
- **Reported:** la review delle 53 guide e i risultati della suite completa
  precedente restano prove ereditate. Non ho ripetuto la revisione editoriale
  completa né verificato le questioni Helidon, Spring, WordPress e React
  elencate nell'handoff.
- **Non eseguiti qui:** suite behavior completa, `check:a11y` completo,
  suite visuale e confronto sistematico di tutti i fotogrammi delle transizioni,
  screen reader, Windows High Contrast reale, zoom reale al 400%, touch,
  browser del floor e CI Ubuntu. Non aggiornata alcuna baseline.

Ordine consigliato: chiudere F1 e F2 con prove mirate; allineare F3 al
requisito; completare le verifiche manuali e di piattaforma già pianificate.
Mantenere `check:size` informativo. I rilievi non giustificano nuove classi
pubbliche né un ampliamento del perimetro applicativo della libreria.
