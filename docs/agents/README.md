# Revisori Claude di Cirth

Questi file sono le copie versionabili delle definizioni locali in
`.claude/agents/`, che è ignorata da Git. I tre nomi, modelli e strumenti
sono identici nelle due posizioni. Se cambi un template, aggiorna anche
la sua copia locale prima di avviare il task.

- `cirth-ux-reviewer`: Opus, xhigh, confronto visuale e percorsi d'uso.
- `cirth-css-reviewer`: Opus, high, contratti e integrazione.
- `cirth-a11y-reviewer`: Opus, high, accessibilità e responsive.

Hanno soltanto Read, Glob e Grep. Il principale resta l'unico writer e
coordinatore di build/suite e fornisce le prove richieste. I file si usano
con il brief del task che il principale passa a ciascun revisore.

Per un altro checkout, copia i tre `cirth-*-reviewer.md` in
`.claude/agents/`, preservando altri agenti, settings e hook. Se la directory
non esisteva all'avvio della sessione, potrebbe servire riavviare Claude.
Formato di riferimento: [subagenti Claude Code](https://code.claude.com/docs/en/sub-agents).
