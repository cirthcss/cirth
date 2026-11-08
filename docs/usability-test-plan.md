# Protocollo di test con utenti per la documentazione di Cirth

Novembre 2026. Prepara il punto A11 dell'[audit UX/UI](design-audit-2026-11-05.md)
e verifica sul campo le ipotesi di A7, A8 e A10, corrette nel frattempo
senza osservare persone reali. Questo documento non riporta risultati: va
usato per condurre le sessioni e raccoglierli.

**Domande a cui rispondere**

1. Uno sviluppatore che non conosce Cirth trova la navigazione globale, l'indice
   della pagina e il cambio di preset, anche su telefono (A11)?
2. Il quickstart in cima a Installation porta a una pagina funzionante senza
   leggere il resto (A8)?
3. La sezione Atlas in home e la pagina Examples bastano a giudicare un
   prodotto finito, prima dei numeri tecnici (A4, A10)?
4. Le miniature del catalogo Recipes fanno riconoscere il tipo di interfaccia
   senza leggerne il testo, soprattutto su telefono (A7)?

**Partecipanti**

Cinque persone sono sufficienti per far emergere i problemi principali di
orientamento. Profilo: sviluppatori web che scrivono HTML e CSS e non hanno
mai usato Cirth. Almeno due svolgono le prove su telefono (iPhone o Android,
browser di sistema), le altre su desktop. Escludere chi ha contribuito al
progetto.

**Preparazione**

- Pubblicare o servire la build della documentazione dal branch da valutare e
  annotare commit, browser e dispositivo di ogni sessione.
- Una sessione dura circa 40 minuti: 5 di introduzione, 30 di compiti, 5 di
  domande finali. Registrare schermo e voce solo con consenso scritto.
- Prima di ogni sessione azzerare cronologia, localStorage e sessionStorage
  del sito, così che preset e gestore di pacchetti non restino quelli della
  persona precedente.
- Condurre prima una sessione pilota con una persona esterna al campione,
  per verificare durata, chiarezza delle consegne e strumenti di
  registrazione; i suoi risultati non entrano nel conteggio.
- Il facilitatore legge i compiti alla lettera e non indica dove cliccare.
  Se la persona resta bloccata per 3 minuti, il compito è fallito; si passa
  al successivo dopo averle mostrato la soluzione.

**Compiti**

I compiti da 1 a 6 partono dalla home; il 7 parte dalla pagina indicata.
Leggere solo il testo tra virgolette, che evita le parole del sito per non
suggerire la strada. Il compito 1 si svolge solo su desktop, il 3 solo su
telefono; gli altri sul dispositivo della sessione.

| # | Compito letto alla persona | Dispositivo | Successo | Ipotesi |
| --- | --- | --- | --- | --- |
| 1 | "Vuoi provare questa libreria su una pagina HTML vuota. Arriva a vedere una pagina con il suo stile." | Desktop | Pagina salvata e aperta con il CSS applicato | A8 |
| 2 | "Trova un esempio di riquadro con un'immagine e copia il suo codice." | Entrambi | Codice di Card o Vertical card copiato dal sito | A7 |
| 3 | "Trova un esempio pronto di tabella di dati." | Telefono | Pagina Data table aperta | A7, A11 |
| 4 | "Cambia l'aspetto di tutto il sito con uno stile diverso, poi torna a quello iniziale." | Entrambi | Preset cambiato e ripristinato | A11 |
| 5 | "Trova come si chiama l'impostazione che cambia il colore dei bordi dei riquadri." | Entrambi | `--cirth-card-border-color` individuata | A11 |
| 6 | "Dimmi se con questa libreria costruiresti un'applicazione gestionale. Mostrami che cosa ti fa decidere." | Entrambi | La persona dà un voto da 1 a 5 alla domanda "quanto ti convince" e lo motiva; si annota se ha aperto Atlas e quali schermate | A4, A10 |
| 7 | Partendo dalla pagina Card: "In questa pagina, vai alla parte che elenca le impostazioni del riquadro." | Entrambi | Usato l'indice della pagina, non la navigazione globale | A11 |

**Cosa osservare**

- Dove la persona cerca per prima (menu a tre punti, indice della pagina,
  ricerca, scorrimento) e se distingue navigazione globale e indice.
- Esitazioni superiori a 10 secondi e frasi come "non so dove", "pensavo".
- Se legge le spiegazioni lunghe di Installation o salta al codice.
- Se riconosce le miniature del catalogo senza ingrandirle.
- Errori di copia: codice parziale, pagina senza `doctype` o senza link CSS.

**Domande finali**

1. Che cosa ti è sembrato più facile e che cosa più faticoso?
2. Quando hai guardato Atlas, che idea ti sei fatto dell'aspetto di
   un'applicazione costruita con Cirth?
3. Su telefono, che cosa ti aspettavi dietro il pulsante con tre punti?

**Registrazione dei risultati**

Una riga per persona e compito: esito (riuscito, riuscito con aiuto,
fallito), tempo, percorso seguito, citazioni rilevanti. Un problema si
considera confermato quando lo incontrano almeno due persone su cinque;
ogni problema confermato va collegato all'ipotesi e alla pagina coinvolta,
con una proposta di correzione. Le decisioni sulle correzioni restano
separate dai risultati, come nell'audit.
