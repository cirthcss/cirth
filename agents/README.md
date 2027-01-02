# Revisori di Cirth

Questa cartella nella root contiene l'unica copia delle definizioni dei
revisori, condivisa e versionabile. Qualsiasi agente può leggerle dal
repository e usarle insieme al brief del task corrente.

- [cirth-css-reviewer](cirth-css-reviewer.md): contratti CSS, cascade,
  specificità, compatibilità browser floor, stampa, RTL e peso compilato.
- [cirth-token-and-surface-reviewer](cirth-token-and-surface-reviewer.md):
  ciclo di vita dei token `--cirth-*`, isolamento classless/scoped,
  propagazione di `--cirth-surface`, preset (`material`, `metro`, `.editorial`)
  ed export DTCG.
- [cirth-a11y-reviewer](cirth-a11y-reviewer.md): semantica HTML/ARIA, stati
  nativi, contrasto WCAG 2.2 AA/AAA, focus, touch 44px, `forced-colors` e
  reflow responsive.
- [cirth-ux-reviewer](cirth-ux-reviewer.md): default nativi, composizione
  applicativa, ricette e risultato visuale.
- [cirth-editorial-reviewer](cirth-editorial-reviewer.md): chiarezza,
  concisione, regola di prosa senza lineette lunghe, ciclo di vita delle spec
  e fedeltà tecnica delle docs.

## Quando invocarli automaticamente

Prima di chiudere una modifica non banale (e prima di proporre un commit o una
PR), l'agente principale attiva automaticamente i revisori in base ai file
toccati (massimo 3 in parallelo):

| File o sottosistema modificato | Revisori da invocare |
| --- | --- |
| `src/components/**`, `src/content/**`, `src/forms/**`, `src/layout/**`, `src/utilities/**` | `cirth-css-reviewer`, `cirth-a11y-reviewer` (più `cirth-ux-reviewer` per cambi visivi/compositivi; più `cirth-token-and-surface-reviewer` se si toccano token, superfici o stampa) |
| `src/theme/**`, `src/presets/**`, `src/cirth.editorial.scss`, `scripts/lib/tokens.js` | `cirth-token-and-surface-reviewer`, `cirth-css-reviewer`, `cirth-a11y-reviewer` |
| `docs/src/content/demos/**`, `docs/src/pages/recipes/**` | `cirth-ux-reviewer`, `cirth-a11y-reviewer`, `cirth-editorial-reviewer` |
| `docs/src/pages/**`, `docs/src/_data/**`, `specs/**` | `cirth-editorial-reviewer` (più `cirth-token-and-surface-reviewer` se toccano `tokens.md`, `foundations.js` o `presets.md`) |
| Nuova spec o cambio breaking (`💥`) | Prima dell'implementazione: `cirth-css-reviewer` / `cirth-token-and-surface-reviewer` + `cirth-a11y-reviewer`; a fine implementazione: tutti i revisori pertinenti |

Esenzione: fix banali che non alterano contratti CSS, accessibilità o prosa
pubblica (es. typo isolato, commento interno, aggiornamento test senza cambio
di comportamento) non richiedono delega ai revisori.

## Regole operative e confini

I revisori lavorano solo in lettura. Il principale resta l'unico writer e
coordinatore di build e suite e fornisce nel brief: diff completo (o elenco
dei file nuovi/modificati), compilati o metriche rilevanti (`check:dist`,
`check:tokens`, `check:size --breakdown`), esiti dei test sui 3 motori e
catture/misure quando è richiesto un giudizio visuale.

Tutti i rilievi **Critico** e **Alto** vanno risolti prima di chiudere il
task o proporre il commit; i rilievi **Medio** e **Basso** vanno risolti o
registrati esplicitamente con motivazione. Una review in sola lettura non
sostituisce mai build, guardrail automatici o test nei browser.

Divisione dei ruoli: `cirth-css-reviewer` verifica selettori, cascade,
browser floor, stampa/RTL e bloat; `cirth-token-and-surface-reviewer` verifica
token, superfici, isolamento classless, preset e DTCG; `cirth-a11y-reviewer`
controlla semantica, contrasto, tastiera, touch e modalità ad alto contrasto;
`cirth-ux-reviewer` valuta gerarchia, ergonomia, ricette e risultato visuale;
`cirth-editorial-reviewer` valuta lingua, spec, anti-drift e conservazione
delle informazioni. I ruoli si confrontano sui rilievi concreti senza
sostituirsi l'uno all'altro.

## Compatibilità fra runtime

Il front matter conserva i metadati di Claude (`name`, `description`, `model`,
`effort`, `tools: Read, Glob, Grep`). Gli altri runtime usano il corpo della
definizione con strumenti equivalenti di sola lettura; i nomi dei modelli e
degli strumenti non sono configurazioni portabili.

In questo checkout `.claude/agents` è un link simbolico a `../agents`.
Modificare o aggiungere un profilo in `agents/` lo rende immediatamente
disponibile anche da quel percorso. Non mantenere copie dentro `docs/` o nelle
cartelle dei singoli runtime. Il link è configurazione locale ignorata da Git;
in un altro checkout, se serve quel percorso, crealo verso la cartella
condivisa senza sovrascrivere agenti o configurazioni locali già presenti.
