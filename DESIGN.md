# DESIGN.md — Brand & UI System · JARVIS (BraggioDestro-UI)

Questo file è il riferimento condiviso per il team, **TurboLumaca** e gli agenti AI che lavorano su `BraggioDestro-UI`.

## 1. Identità & Metafora Operativa
- **Ruolo del prodotto**: Cabina di comando agentica multi-entità (`LBC_HOLDING`, `GENIO_SRL`, `PIVA_TITOLARE`, `PRIVATO`).
- **Cuore operativo**: **Orbita ricorsiva** — al livello 0 mostra `JARVIS Core` al centro e le 4 macro-aree (`Soldi`, `Ufficio e collaboratori`, `Riunioni`, `Progetti`) sull'anello; cliccando un ramo, **quel ramo diventa il nuovo nucleo centrale** e apre le sue sottosezioni sull'orbita.
- **Priorità funzionale**: far agire JARVIS verso l'esterno (compilazione bozze, istruzioni, archiviazione intelligente su **NAS** `/NAS/...`) mantenendo una vista pulita e live dei processi in corso.

## 2. Palette & Token (`--jv-*`)
- **Tema primario (Dark Executive)**:
  - Sfondo app `--jv-bg`: `#0B0F17`
  - Superfici card `--jv-surface`: `#121826` con highlight hairline `inset 0 1px 0 rgba(255,255,255,0.05)`
  - Inset / input `--jv-inset`: `#0F1522`
  - Accento primario `--jv-cobalt`: `#3B82F6`
  - Attesa conferma / attenzione `--jv-amber`: `#F59E0B`
  - Completato / margine positivo: `#10B981`
  - Testo primario `--jv-ink`: `#F1F5F9` · secondario `--jv-text-dim`: `#94A3B8`
- **Tema alternativo (Light · Shelby White & Cobalt)**:
  - Sempre disponibile con toggle 1-click in alto per sale demo luminose (`#F8FAFC` / `#FFFFFF` / `#0B3B8C`).

## 3. Tipografia & Numeri
- **Testo**: `Inter` (`--font-inter`)
- **Numeri, importi, percentuali, percorsi `/NAS/...`**: `JetBrains Mono` / classe `.jv-num` con `tabular-nums`.
- **Formati italiani**: valuta `1.234,56 €`, date `GG/MM/AAAA`, fuso `Europe/Rome`.

## 4. Stati Semantici AI (`V4ThinkingOrb`)
- `idle` (**Pronto**): anello cobalto calmo.
- `composing` (**In attesa conferma**): anello tratteggiato ambra in rotazione lenta — indica presenza di una GenUI Action Card da confermare (`RF-5.6.5`).
- `working` (**Agente attivo**): doppio anello cobalto/ciano in rotazione fluida — indica processo in corso verso NAS o esterno.
- `done` (**Archiviato**): anello smeraldo pulito al completamento.

## 5. Regole Anti-Slop (`unslop` + `ponytail`)
- Nessun testo meta da mockup nell'interfaccia visibile (niente label tipo "Mockup v4" o "Prototipo").
- Nessuna sovrapposizione di finestre flottanti sui contenuti operativi principali: dettagli sempre in vista full-page pulita.
- Zero nuove librerie UI/CSS ridondanti: riutilizzare Tailwind v4, shadcn/Radix, `NumberFlow` e SVG nativi.
- **RBAC rigoroso**: `OWNER` vede tutto + Assistente; `SEGRETERIA` e `TUTOR` hanno Zero-Access su cassa/consolidato e Assistente disabilitato.
