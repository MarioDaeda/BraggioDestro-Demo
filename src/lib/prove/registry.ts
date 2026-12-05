/*
  Registro centrale del Laboratorio Prove Interfaccia (Demo 14 dicembre).
  Ogni nuova proposta di TurboLumaca si registra qui aggiungendo una voce
  a `UI_PROPOSALS` e creando la relativa pagina in `src/app/prove/<slug>/page.tsx`.
*/

export type ProposalStatus = "baseline" | "in-prova" | "candidata-demo" | "archiviata";

export type DemoSceneId =
  | "overview"
  | "finanza"
  | "scadenze"
  | "video"
  | "assistente"
  | "rbac";

export interface UiProposal {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  author: string;
  status: ProposalStatus;
  href: string;
  tags: string[];
  demoScenes: DemoSceneId[];
  strengths: string[];
  risks: string[];
  createdAt: string;
}

export interface EvalCriterion {
  id: string;
  label: string;
  description: string;
  weight: 1 | 2 | 3;
}

export const DEMO_SCENES: Record<DemoSceneId, { label: string; short: string }> = {
  overview: {
    label: "Overview multi-entità",
    short: "Overview",
  },
  finanza: {
    label: "Finanza & Elisione infragruppo",
    short: "Finanza",
  },
  scadenze: {
    label: "Scadenze F24 & Costi fissi",
    short: "F24",
  },
  video: {
    label: "Archivio Video & Menzioni",
    short: "Video",
  },
  assistente: {
    label: "Assistente JARVIS",
    short: "JARVIS",
  },
  rbac: {
    label: "Vista Ruoli RBAC",
    short: "RBAC",
  },
};

export const EVAL_CRITERIA: EvalCriterion[] = [
  {
    id: "chiarezza-5s",
    label: "Chiarezza immediata (regola dei 5 secondi)",
    description: "Un cliente non tecnico capisce subito dove guardare e cosa cliccare senza spiegazioni.",
    weight: 3,
  },
  {
    id: "finanza-perimetri",
    label: "Leggibilità Finanza & Perimetri",
    description: "Distinzione chiara tra LBC, Genio, P.IVA, Privato, totali e scadenze F24.",
    weight: 3,
  },
  {
    id: "video-ricerca",
    label: "Flusso Archivio Video & Menzioni",
    description: "Riproduzione fluida, ricerca nella trascrizione e commenti con menzioni ben leggibili.",
    weight: 2,
  },
  {
    id: "assistente",
    label: "Integrazione Assistente JARVIS",
    description: "Sempre raggiungibile quando serve, con scheda Conferma/Annulla leggibile e non invasivo.",
    weight: 2,
  },
  {
    id: "affidabilita-demo",
    label: "Affidabilità live in sala demo",
    description: "Comportamento solido su 1366×768, 1440×900 e mobile senza sovrapposizioni o tagli.",
    weight: 3,
  },
  {
    id: "velocita-integrazione",
    label: "Velocità di collegamento a jarvis-alpha",
    description: "Facilità di sostituire i dati mock con le API FastAPI reali entro il 14 dicembre.",
    weight: 2,
  },
];

export const UI_PROPOSALS: UiProposal[] = [
  {
    id: "v1-orbitale",
    code: "V1",
    title: "Nucleo Orbitale + Finestre Libere",
    subtitle: "Proposta originale su /: ellisse 16:9 interattiva con finestre desktop trascinabili.",
    author: "TurboLumaca",
    status: "baseline",
    href: "/",
    tags: ["Ellisse orbitale", "Window Manager", "Shelby White & Cobalt"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente"],
    strengths: [
      "Forte impatto visivo iniziale e identità riconoscibile JARVIS.",
      "Consente di affiancare più finestre con filtri perimetro indipendenti.",
    ],
    risks: [
      "Curva di apprendimento per utenti abituati a dashboard tradizionali.",
      "Gestione finestre su schermi 1366×768 o in presentazione rapida da verificare.",
    ],
    createdAt: "2026-12-03",
  },
  {
    id: "v2-cockpit-lineare",
    code: "V2",
    title: "Cockpit Lineare (Focus Singolo)",
    subtitle: "Variante comparativa sobria: cabina di sintesi + viste a tutta pagina con tab di sezione.",
    author: "Lab",
    status: "in-prova",
    href: "/prove/v2-cockpit-lineare",
    tags: ["Focus singolo", "Breadcrumb & Tab", "Stessi pannelli V1"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente"],
    strengths: [
      "Zero sovrapposizioni: ogni sezione è subito leggibile e scorrevole su qualsiasi schermo.",
      "Passaggio rapido tra sottocategorie sorelle tramite tab orizzontali.",
    ],
    risks: [
      "Meno scenografica dell'ellisse orbitale in apertura demo.",
      "Non permette il confronto affiancato di due finestre nello stesso momento.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v3-bento-radiale",
    code: "V3",
    title: "Nucleo Orbitale Agentico (Post-14)",
    subtitle: "Orbita ricorsiva al centro (ogni ramo diventa nucleo), Dispatcher NAS/esterno stile GenUI e Processi live.",
    author: "Lab · Post-14",
    status: "in-prova",
    href: "/prove/v3-bento-radiale",
    tags: ["Orbita ricorsiva", "Dispatcher NAS", "Processi Live", "Switch RBAC"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente", "rbac"],
    strengths: [
      "Il ramo selezionato diventa il nuovo nucleo dell'orbita aprendo subito le sue sottosezioni.",
      "Focus su azioni agentiche esterne e instradamento NAS con vista pulita dei processi in corso.",
    ],
    risks: [
      "Da verificare col cliente che la transizione da monitoraggio a cabina agentica sia immediata al primo sguardo.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v4-agentic-os",
    code: "V4",
    title: "JARVIS Agentic OS (Orbita + Thinking Orb + GenUI)",
    subtitle: "Stack completo: DESIGN.md, Thinking Orb a 4 stati, allegati rapidi, path NAS editabile e step live espandibili.",
    author: "Lab · Stack Finale",
    status: "in-prova",
    href: "/prove/v4-agentic-os",
    tags: ["Thinking Orb", "Orbita ricorsiva", "GenUI NAS", "DESIGN.md"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente", "rbac"],
    strengths: [
      "Stati semantici vivi dell'agente nel nucleo dell'orbita (Pronto / Conferma / Attivo / Archiviato).",
      "Percorso NAS modificabile prima della conferma e log step-by-step espandibile in Processi Live.",
    ],
    risks: [
      "Verificare su 1366×768 che le 3 colonne restino ariose con una GenUI Card e un processo espansi.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v5-prompt-first",
    code: "V5",
    title: "JARVIS Orbita-First (Zero-Rumore)",
    subtitle: "Orbita ricorsiva pulita come home principale: clicca un ramo per le sottosezioni, clicca il nucleo per parlare con JARVIS (GenUI + trasferte 2026 + NAS).",
    author: "Lab · Direzione Pulita",
    status: "in-prova",
    href: "/prove/v5-prompt-first",
    tags: ["Orbita-First", "Zero-Rumore", "Nucleo → Chat", "GenUI Reale", "RBAC"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente", "rbac"],
    strengths: [
      "Elimina la dispersione: un solo campo conversazionale con risposte su dati reali e conferma NAS.",
      "Orbita ricorsiva e viste complete (Rimborsi KM 2026, F24, Video) richiamabili in 1 click.",
    ],
    risks: [
      "Richiede che l'utente sia guidato dai suggerimenti iniziali alla prima apertura.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v6-arco-rotante",
    code: "V6",
    title: "JARVIS Arco Rotante (Desktop + Mobile)",
    subtitle: "Semicerchio rotante stile Hello Monday (00..04): ruotando apre la chat o le sottosezioni, con toggle Desktop / Telefono 390px.",
    author: "Lab · Ispirazione 08",
    status: "candidata-demo",
    href: "/prove/v6-arco-rotante",
    tags: ["Arco rotante", "Desktop + Telefono", "Light/Dark", "Trasferte 2026", "RBAC"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente", "rbac"],
    strengths: [
      "Navigazione fluida a semicerchio (rotella, frecce, swipe) adatta sia a Desktop sia a Telefono.",
      "Zero affollamento: mostra solo la voce centrata e le sue sottosezioni o la chat JARVIS.",
    ],
    risks: [
      "Verificare la leggibilità dell'arco su schermi molto stretti sotto 360px.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v7-costellazione",
    code: "V7",
    title: "Costellazione Orb + Prompt (Home Snella)",
    subtitle: "Ispirata al pin Pinterest 4945: Orb a sinistra, curve verso 4 rami, ispettore singolo a destra e palette Slate & Burnt Orange.",
    author: "Lab · Pinterest",
    status: "in-prova",
    href: "/prove/v7-costellazione",
    tags: ["Costellazione", "Slate & Orange", "Desktop + Telefono", "Home snella"],
    demoScenes: ["overview", "finanza", "video", "assistente"],
    strengths: [
      "Massima pulizia visiva: un solo ramo ispezionato per volta + barra prompt unica.",
      "Palette calda e distintiva lontana dal solito blu AI.",
    ],
    risks: [
      "Solo schermata iniziale di test estetico/UX.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v8-energy-flow",
    code: "V8",
    title: "Flusso NAS ZEUS-X + Prompt (Home Snella)",
    subtitle: "Ispirata a ZEUS-X + AI Task Tracker: sorgenti (Telegram/Zoom/PDF) collegate a JARVIS verso le cartelle NAS, palette Navy & Ochre.",
    author: "Lab · Pinterest",
    status: "in-prova",
    href: "/prove/v8-energy-flow",
    tags: ["Energy Flow", "Navy & Ochre", "Desktop + Telefono", "Pipeline NAS"],
    demoScenes: ["overview", "finanza", "video", "assistente"],
    strengths: [
      "Rende visibile immediatamente il lavoro agentico di smistamento verso il NAS.",
    ],
    risks: [
      "Solo schermata iniziale di test estetico/UX.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v9-cortex-command",
    code: "V9",
    title: "Cortex Command Flow (Home Snella)",
    subtitle: "Ispirata al pin Cortex XSIAM: Ingressi → JARVIS Core → Automatizzate NAS vs Da confermare con approvazione 1-click.",
    author: "Lab · Pinterest",
    status: "in-prova",
    href: "/prove/v9-cortex-command",
    tags: ["Cortex Flow", "Carbon & Teal", "Desktop + Telefono", "Approva 1-click"],
    demoScenes: ["overview", "finanza", "video", "assistente"],
    strengths: [
      "Racconta in 3 secondi cosa fa JARVIS in automatico e cosa aspetta conferma.",
    ],
    risks: [
      "Solo schermata iniziale di test estetico/UX.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v10-cy-focus",
    code: "V10",
    title: "CY-FOCUS Wireframe Core (Home Snella)",
    subtitle: "Ispirata a CY-FOCUS: ossidiana + arancio bruciato, slim rail, sfera wireframe a punti SVG e switch Essenziale/Avanzata.",
    author: "Lab · Pinterest",
    status: "in-prova",
    href: "/prove/v10-cy-focus",
    tags: ["CY-FOCUS", "Ossidiana & Arancio", "Sfera Wireframe", "Desktop + Telefono"],
    demoScenes: ["overview", "finanza", "video", "assistente"],
    strengths: [
      "Estetica di forte carattere e leggibilità alta sia su Desktop sia su Telefono.",
    ],
    risks: [
      "Solo schermata iniziale di test estetico/UX.",
    ],
    createdAt: "2026-12-05",
  },
  {
    id: "v11-ibrido-jarvis",
    code: "V11",
    title: "Cabina Lineare (Tab + Cortex + Zero-Rumore)",
    subtitle: "Layout centrato ad alta leggibilità: barra tab 00..04 in testa, coda Cortex con Approva/Ignora e composer unificato.",
    author: "Lab · Ibrido",
    status: "candidata-demo",
    href: "/prove/v11-ibrido-jarvis",
    tags: ["Ibrido", "Arco 00..04", "Cortex Split", "CY-FOCUS", "Desktop + Telefono"],
    demoScenes: ["overview", "finanza", "scadenze", "video", "assistente"],
    strengths: [
      "Sintesi più equilibrata tra navigazione a sottosezioni, conferma NAS e uso Desktop/Telefono.",
    ],
    risks: [
      "Solo schermata iniziale: da collegare alle viste complete se scelta come vincitrice.",
    ],
    createdAt: "2026-12-05",
  },
];

export const STATUS_META: Record<
  ProposalStatus,
  { label: string; badgeClass: string }
> = {
  baseline: {
    label: "Baseline",
    badgeClass:
      "border-[var(--jv-cobalt)]/30 bg-[color-mix(in_oklab,var(--jv-cobalt)_10%,transparent)] text-[var(--jv-cobalt)]",
  },
  "in-prova": {
    label: "In prova",
    badgeClass:
      "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)]",
  },
  "candidata-demo": {
    label: "Candidata Demo 14/12",
    badgeClass:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  archiviata: {
    label: "Archiviata",
    badgeClass:
      "border-[var(--jv-border)] bg-[var(--jv-panel-2)] text-[var(--jv-text-faint)]",
  },
};
