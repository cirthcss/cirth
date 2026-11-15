# Proposta di stile editoriale per le docs

Stato: proposta del 14 novembre 2026, da usare nel prossimo intervento di
revisione. Non descrive una riscrittura già applicata e non dichiara
conformità ASD-STE100.

## Obiettivo

Scrivere istruzioni precise per chi può conoscere poco HTML, CSS e
accessibilità. Ridurre il lavoro necessario per capire una pagina senza
eliminare le informazioni necessarie per usare correttamente Cirth.

Il riferimento è l'inglese tecnico semplificato ispirato a STE, adattato
alla documentazione web. ASD-STE100 combina regole di scrittura e vocabolario
controllato; qui si propone un insieme di regole editoriali del progetto.
Le [FAQ del manutentore dello standard](https://www.asd-ste100.org/STE_faq.html)
spiegano che principi come frasi brevi, argomento unico e voce attiva possono
essere adottati anche in altri contesti.

## Regole operative

1. **Aprire con l'uso.** La prima frase dice a cosa serve l'elemento o la
   classe e quando usarli. Evitare un'introduzione astratta al web.
2. **Rendere esplicito il soggetto.** Distinguere cosa fa il browser, cosa
   applica Cirth e cosa implementa l'applicazione. Evitare formule come
   "the card owns the decision" o "the heading reads above the fields".
3. **Separare le azioni.** Nelle procedure usare verbi diretti e una sola
   istruzione per frase. Mettere prima una condizione necessaria all'azione.
   Questa scelta riprende i principi della
   [sezione sulle procedure di STE](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf).
4. **Usare frasi brevi e complete.** Puntare normalmente a 20 parole nelle
   istruzioni e 25 nelle spiegazioni. Sono obiettivi editoriali, non soglie
   di errore automatiche. Mantenere articoli e collegamenti logici.
5. **Un concetto per paragrafo.** Normalmente due o tre frasi. Unire frasi
   che spiegano una stessa relazione; evitare sequenze telegrafiche.
6. **Usare un termine coerente.** Chiamare preset un preset, schema light/dark
   uno schema e tema una configurazione di token. Distinguere focus,
   selezione, nome accessibile e testo visibile. Conservare i nomi delle API.
7. **Spiegare i termini necessari.** Alla prima occorrenza rilevante nella
   pagina, dare una definizione breve. Non richiedere di conoscere ARIA per
   seguire una procedura; non ripetere un tutorial generale in ogni pagina.
8. **Collegare azione e motivo.** Dare il motivo quando cambia una decisione
   dell'autore. Per esempio, spiegare che un'intestazione di tabella
   identifica i dati associati prima di mostrare come usare `scope`.
9. **Conservare la forza delle affermazioni.** Non trasformare una
   raccomandazione in obbligo, un limite in divieto o una possibilità in
   garanzia. Non sostituire sistematicamente should e can con must.
10. **Preferire esempi minimi e completi.** Spiegare attributi, stato e
    responsabilità che contano per l'esempio. Non introdurre classi o token
    per accorciare una spiegazione.
11. **Usare liste e tabelle quando aiutano.** Numeri per procedure, punti per
    condizioni indipendenti, tabelle per scelte confrontabili. Evitare una
    tabella che contenga soltanto un paragrafo spezzato in celle.
12. **Conservare MDN e le fonti.** Collegare l'elemento, l'attributo o l'API
    vicino alla spiegazione pertinente. La pagina deve restare utilizzabile
    senza aprire i link; MDN approfondisce comportamento e semantica.
13. **Tagliare ripetizioni e commenti sulla pagina.** Eliminare formule come
    "this section shows" e ripetizioni di ciò che il codice rende già chiaro.
    Conservare avvertenze su focus, validazione, errori e limiti reali.
14. **Mantenere i termini tecnici naturali.** Consentire parole come rendering,
    heading e padding quando sono precise. Non applicare un divieto meccanico
    a tutti i termini in -ing o sostituire termini web con perifrasi insolite.
15. **Adattare la struttura al contenuto.** Una utility può richiedere pochi
    paragrafi. Un pattern con richieste e stati richiede più spiegazioni.
    Non aggiungere sezioni vuote per rispettare un modello universale.

Mantenere la convenzione ortografica coerente con il contenuto corrente;
non avviare una conversione generale tra inglese britannico e americano
come effetto collaterale. Nessun punteggio "80% STE" o "conforme STE"
calcolato dal conteggio delle frasi.

## Ordine delle informazioni

Per una pagina di riferimento, quando pertinente:

- Uso e scelta dell'HTML.
- Esempio minimo funzionante.
- Comportamento nativo e modifiche di Cirth.
- Opzioni e composizioni frequenti.
- Limiti, responsabilità applicative e riferimenti mirati.

L'accessibilità si spiega dove serve: per esempio, nome del campo accanto
al markup del campo, focus accanto al comportamento del dialog. Non relegare
tutte le informazioni necessarie a una generica nota finale.

## Esempi del tono proposto

### Card

> Use `<article>` for self-contained content, such as a product or a post.
> Cirth displays it as a card.
>
> For other content, add `.card` to an appropriate element.
> The `.card` class is available in class-enabled builds.

Questa introduzione non sostituisce le indicazioni sui landmark, sui titoli
o sulle bande. Quelle informazioni restano nelle sezioni pertinenti.

### Campo con etichetta

> Give the input a visible label.
> To associate a separate label with the input, match its `for` value to the input's `id`.
> This association gives the input an accessible name and lets users activate it through the label.

Il termine viene spiegato nel punto d'uso. Il riferimento può essere
[MDN: label](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label).
Il testo descrive l'associazione esplicita; non dichiara che sia l'unica
forma valida, perché un input può anche essere contenuto nella label.

### Row

> Use `.row` for controls that must share the available width.
> Each child starts at `12rem` and grows to fill its line.
> Children wrap when the container has insufficient space.
>
> Use `.actions` when buttons must keep their natural widths.

Le misure devono essere verificate sul sorgente prima di applicare l'esempio
alla pagina. La semplificazione non rende un valore proposto un contratto.

## Applicazione e controllo

Iniziare con Card, Text inputs e Screen-reader only: coprono semantica,
form, accessibilità e utility. Controllare che il risultato mantenga
istruzioni, motivi necessari, condizioni, API e collegamenti. Usare questi
campioni per applicare lo stesso stile agli altri gruppi delle docs.

Non imporre una riduzione percentuale di parole. Il criterio è che il
lettore trovi prima la risposta e conservi tutte le informazioni necessarie
per usarla. Un controllo di lunghezza può segnalare frasi da rivedere, ma
non può provare correttezza, chiarezza o conformità allo standard.
