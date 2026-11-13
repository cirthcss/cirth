# Revisione del markup: significato prima della presentazione

Decisione del maintainer, 9 novembre 2026: scegliere gli elementi per il
loro significato, non perché il CSS di Cirth li rende comodi. Questa nota
integra il task Primer; non è una
nuova regola che sostituisce AGENTS.md o una spec del comportamento CSS.

## Principio

Prima determinare contenuto, relazioni e comportamento; poi scegliere il
markup; infine applicare la presentazione. Se HTML non ha un elemento
specifico appropriato, div e span sono contenitori neutri corretti. Non
aggiungere significati inesistenti per ottenere una cornice o un colore.
[MDN su span](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/span)
descrive precisamente questo uso.

| Contenuto o funzione | Scelta canonica |
| --- | --- |
| Badge passivo, stato o categoria inline | Span con `.badge` e testo significativo; nessun controllo o live role implicito |
| Messaggio statico generico | Div con `.notice`, oppure p se il messaggio è un unico paragrafo e il pattern lo supporta |
| Riepilogo strutturato di errori | Section con heading e nome appropriato quando forma una vera sezione; focus/annuncio scelti per il flusso reale |
| Annuncio dinamico di un esito | Markup adatto al contenuto e status/alert soltanto quando il comportamento di annuncio è richiesto |
| Percorso gerarchico | Nav nominata, ol, li e veri link; corrente identificata |
| Dati tabellari | Table, caption e header con associazioni appropriate; div neutro per una cornice puramente visuale |
| Card di contenuto indipendente | Article quando il contenuto è davvero una composizione autonoma; non ogni box è un article |
| Pannello generico o interno di un dialog | Dialog per l'interazione; un wrapper neutro quando serve solo a presentare il pannello |
| Icona decorativa | SVG inline o span con artwork CSS, nascosto alle tecnologie assistive; non i |
| Controllo con sola icona | Button o link secondo l'azione, con un nome accessibile; l'artwork decorativo non sostituisce il nome |

La tabella non rende un tag obbligatorio indipendentemente dal contesto.
Article può anche rappresentare un widget autonomo: non è limitato a un
testo editoriale, ma non va scelto automaticamente per avere bordo e ombra.
Vedi [MDN su article](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/article).
Section, aside, header e footer richiedono a loro volta una funzione reale.

## Icone

Il tag i rappresenta testo distinto per voce o convenzione, non una
categoria di immagini. Non usarlo come hook per icone, anche se una
libreria esterna lo propone. Il suo uso testuale appropriato resta valido:
la pagina Typography mostra `<i lang="la">in situ</i>` e lo spiega.
Non introdurre un divieto indiscriminato che cancelli quell'esempio.
Riferimenti: [MDN su i](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/i)
e [WAI sulle immagini decorative](https://www.w3.org/WAI/tutorials/images/decorative/).

Un'icona che comunica informazione non presente altrove deve avere
un'alternativa accessibile adatta al contesto. Non nascondere il solo
contenuto informativo e non annunciare due volte l'etichetta di un pulsante.

## Riscontri iniziali, non revisione esaustiva

Ispezione dei sorgenti il 9 novembre, sullo stato descritto nell'audit:

- Notice usa div per i messaggi brevi e una section titolata per il
  riepilogo. Badge è ancora una proposta su span: scelte coerenti.
- Nelle demo e nei template cercati, i non è usato come icona. I riferimenti
  trovati sono la spiegazione e l'esempio testuale di Typography; lo
  shortcode icon genera SVG decorativi.
- `docs/src/_includes/framework-specimen.njk` usa un blockquote con
  role status per un messaggio operativo non presentato come citazione.
  Va corretto: [blockquote](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/blockquote)
  rappresenta una citazione estesa, non un box di feedback.
- Modal, ricerca e menu mobile usano un article interno al dialog. Il CSS
  attuale seleziona proprio quel wrapper per la presentazione. Questo
  accoppiamento va rivisto: motivare un eventuale article per il contenuto
  reale, non per ottenere lo stile. Lo stesso controllo serve per sign-in,
  form card e altri pannelli. Non tutti sono automaticamente invalidi.

## Lavoro richiesto prima della rifinitura estetica

1. Censire demo, snippet, template e specimen interessati: elemento,
   significato, comportamento e motivo della scelta. Distinguerli da
   fixture tecnici che misurano un selettore senza essere esempi consigliati.
2. Correggere gli abusi chiari. Non sostituirli con altri tag impropri o
   ARIA usata per cancellare un significato scelto male.
3. Dove il CSS richiede il tag sbagliato per un pannello, progettare il
   supporto al markup corretto nella libreria. Una classe di presentazione
   su un contenitore neutro è ammessa e preferibile a una falsa semantica.
   Scrivere la spec prima di cambiare selettori/default/API, preservando
   compatibilità ed esplicitando i limiti dei build classless.
4. Documentare la scelta nei componenti e nei Patterns. Verificare nomi,
   landmark, heading, form, focus e albero di accessibilità dove pertinente.
   HTML valido e axe verde non dimostrano da soli che il significato sia giusto.

Questa preparazione non ha modificato il markup di prodotto né eseguito
una nuova verifica con screen reader. Atlas resta fuori ambito e sospeso.
