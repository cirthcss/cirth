# Revisori di Cirth

Questa cartella nella root contiene l'unica copia delle definizioni dei
revisori, condivisa e versionabile. Qualsiasi agente può leggerle dal
repository e usarle insieme al brief del task corrente.

- [cirth-ux-reviewer](cirth-ux-reviewer.md): confronto visuale e percorsi d'uso.
- [cirth-css-reviewer](cirth-css-reviewer.md): contratti CSS e integrazione.
- [cirth-a11y-reviewer](cirth-a11y-reviewer.md): accessibilità e responsive.
- [cirth-editorial-reviewer](cirth-editorial-reviewer.md): chiarezza,
  concisione e fedeltà tecnica dei testi.

I revisori lavorano solo in lettura. Il principale resta l'unico writer e
coordinatore di build e suite e fornisce le prove richieste. Il brief e le
spec correnti delimitano la revisione; i riferimenti a task storici nei
profili non autorizzano modifiche o attività fuori ambito.

Il revisore editoriale valuta la lingua e la conservazione delle
informazioni. Il revisore UX valuta orientamento e risultato visuale;
quello a11y controlla semantica e interazione; quello CSS verifica contratti
e integrazione. Una riscrittura può richiedere sia review editoriale sia
controllo tecnico o a11y: i ruoli si confrontano sui rilievi concreti, senza
sostituirsi l'uno all'altro.

Il front matter conserva i metadati di Claude: nome, descrizione, modello,
effort e strumenti Read, Glob e Grep. Gli altri runtime possono usare il
corpo della definizione con strumenti equivalenti di sola lettura; i nomi
dei modelli e degli strumenti non sono configurazioni portabili.

In questo checkout `.claude/agents` è un link simbolico a `../agents`.
Modificare un profilo da quel percorso modifica lo stesso file nella root.
Non mantenere copie dentro `docs/` o nelle cartelle dei singoli runtime.
Il link è configurazione locale ignorata da Git; in un altro checkout,
se serve quel percorso, crealo verso la cartella condivisa senza
sovrascrivere agenti o configurazioni locali già presenti.
