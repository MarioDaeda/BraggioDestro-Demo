# Laboratorio Prove Interfaccia · Demo 14 Dicembre

Questo branch (`feat/ui-lab-prove`) struttura un **Laboratorio UI multi-variante** dentro `BraggioDestro-UI` per confrontare rapidamente le proposte di interfaccia prima di collegarle al backend `jarvis-alpha` in vista della **demo del 14 dicembre**.

## Cosa c'è nel Laboratorio

| Rotta | Descrizione |
| :--- | :--- |
| `/` | **V1 · Nucleo Orbitale + Finestre Libere** (proposta originale di TurboLumaca, intatta) |
| `/prove` | **Hub Prove & Griglia di Valutazione** con catalogo proposte, voti 1–5 pesati, note salvate in `localStorage` ed export Report Markdown |
| `/prove/v2-cockpit-lineare` | **V2 · Cockpit Lineare** (focus singolo con breadcrumb e tab orizzontali) |
| `/prove/v3-bento-radiale` | **V3 · Nucleo Orbitale Agentico** (orbita ricorsiva + Dispatcher NAS/esterno + Processi live) |
| `/prove/v4-agentic-os` | **V4 · JARVIS Agentic OS** (`DESIGN.md` + `V4ThinkingOrb` + allegati rapidi + path NAS editabile + step live espandibili) |
| `/prove/v5-prompt-first` | **V5 · JARVIS Orbita-First (Zero-Rumore)** (solo Orbita in home, click sul nucleo → chat naturale con GenUI) |
| `/prove/v6-arco-rotante` | **V6 · JARVIS Arco Rotante (Desktop + Mobile)** (semicerchio rotante stile *Hello Monday*, toggle Desktop / Telefono `390px`) |

### Risorse aggiuntive su questo branch
- `DESIGN.md`: brand file & design system condiviso (palette Dark Executive / Light, token `--jv-*`, stati semantici AI, regole `unslop` + `ponytail`).
- `docs/ispirazioni_ui/`: 8 ispirazioni visive catalogate in `INDEX.md`.
- `src/lib/jarvis/trasferte-2026.ts` + `src/components/jarvis/trasferte-km-panel.tsx`: **117 tratte reali 2026** importate dal Google Sheet trasferte (tariffa ACI `0,608755 €/km`, `+15 km` interni/giorno, esclusioni riga 9/GSL) + simulazione inserimento da foto Telegram.

### Controlli rapidi durante le prove
- **`Alt+P`**: apre/chiude lo switcher flottante in basso a sinistra per saltare tra V1, V2, future proposte e Hub `/prove`.
- **`Alt+Shift+P`** oppure **`?demo=1`** nell'URL (es. `http://localhost:3000/?demo=1` o `http://localhost:3000/prove/v2-cockpit-lineare?demo=1`): nasconde completamente lo switcher per provare l'interfaccia pulita come in sala demo.

---

## Avvio locale su Windows PowerShell

> Nota: gli script `dev` e `build` in `package.json` usano sintassi Unix (`tee`, `cp -r`). Su Windows PowerShell usare direttamente `npx next`:

```powershell
cd "e:\Progetti\Jarvis Rimini\BraggioDestro-UI"
npx next dev -p 3000
```

Poi aprire:
- Hub e griglia di valutazione: `http://localhost:3000/prove`
- Baseline V1: `http://localhost:3000/`
- Variante V2: `http://localhost:3000/prove/v2-cockpit-lineare`

Verifica build di produzione:
```powershell
npx tsc --noEmit
npx next build
```

---

## Come aggiungere una nuova proposta di TurboLumaca (2 file)

1. **Crea la pagina della variante** in `src/app/prove/<slug>/page.tsx` riutilizzando i dati mock condivisi in `src/lib/jarvis/data.ts` (e, se utile, i componenti in `src/components/jarvis/`).
2. **Registra la proposta** in `src/lib/prove/registry.ts` aggiungendo una voce a `UI_PROPOSALS`. Apparirà automaticamente in `/prove`, nella griglia di valutazione e nello switcher `Alt+P`.

---

## Checklist di verifica pre-demo (prima di scegliere la variante definitiva)

- [ ] **1366×768** (portatile standard in sala demo): niente tagli orizzontali, barra laterale e pannelli leggibili, Assistente apribile senza coprire azioni chiave.
- [ ] **1440×900 / 1920×1080**: layout equilibrato, `AssistantDrawer` persistente su `2xl` non invasivo.
- [ ] **Mobile (`390×844`)**: `MobileSidebar` funzionante, tabelle e filtri perimetro (`LBC`, `Genio`, `P.IVA`, `Privato`) utilizzabili.
- [ ] **Accessibilità & `prefers-reduced-motion`**: navigazione `Ctrl+K` (Command Palette), `Esc` per chiudere/tornare indietro, animazioni ridotte rispettate.
- [ ] **Copertura scene demo 14/12**: Overview multi-entità, Finanza & Elisione, Scadenze F24, Archivio Video & Menzioni, Assistente JARVIS (`Conferma / Annulla`), predisposizione Vista Ruoli RBAC.
