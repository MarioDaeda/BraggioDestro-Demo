"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { MotionConfig } from "motion/react";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Ban,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronRight,
  Compass,
  FileCheck2,
  FileText,
  Film,
  FolderUp,
  Landmark,
  Moon,
  Paperclip,
  Plus,
  Receipt,
  SendHorizontal,
  ShieldAlert,
  Sun,
} from "lucide-react";
import { SectionWindowBody } from "@/components/jarvis/section-window";
import { SECTION_META } from "@/components/jarvis/section-panels";
import {
  V3OrbitalCore,
  type DemoRole,
} from "@/components/prove/v3-orbital-core";
import {
  orbStateLabel,
  V4ThinkingOrb,
  type OrbState,
} from "@/components/prove/v4-thinking-orb";
import {
  DEADLINES,
  FINANCE_BY_ENTITY,
  MEETINGS_TODAY,
  NAV_PARENT_OF,
  NAV_TREE,
  OPERATIONS,
  VIDEO_PIPELINE,
} from "@/lib/jarvis/data";
import { fmtEUR, fmtNum } from "@/lib/jarvis/format";
import {
  calcolaTotaliTrasferte,
  TARIFFA_KM_ACI,
  TRASFERTE_2026,
  type TrasfertaRow,
} from "@/lib/jarvis/trasferte-2026";
import { cn } from "@/lib/utils";

/*
  ── V5 · JARVIS Zero-Rumore (Prompt-First + Orbita on-demand) ──────────
  · Unico ingresso in linguaggio naturale al centro (zero doppia chat,
    zero sidebar fissa, zero dashboard affollata).
  · Risposte reali in Generative UI sui dati SRS e sulle 117 trasferte 2026.
  · Azioni NAS & esterne con Conferma/Annulla + percorso editabile.
  · Orbita ricorsiva e sezioni complete richiamabili solo su richiesta.
*/

const DARK_THEME_VARS: CSSProperties = {
  ["--jv-bg" as string]: "#0B0F17",
  ["--jv-surface" as string]: "#121826",
  ["--jv-slate" as string]: "#1A2234",
  ["--jv-steel" as string]: "#64748B",
  ["--jv-chrome" as string]: "#243047",
  ["--jv-cobalt" as string]: "#3B82F6",
  ["--jv-cobalt-bright" as string]: "#60A5FA",
  ["--jv-ink" as string]: "#F1F5F9",
  ["--jv-amber" as string]: "#F59E0B",
  ["--jv-amber-ink" as string]: "#FBBF24",
  ["--jv-panel" as string]: "#121826",
  ["--jv-panel-2" as string]: "#161E30",
  ["--jv-inset" as string]: "#0F1522",
  ["--jv-border" as string]: "rgba(148, 163, 184, 0.16)",
  ["--jv-border-strong" as string]: "rgba(148, 163, 184, 0.34)",
  ["--jv-text-dim" as string]: "#94A3B8",
  ["--jv-text-faint" as string]: "#64748B",
  ["--jv-orange-soft" as string]: "rgba(245, 158, 11, 0.16)",
  ["--jv-ice-soft" as string]: "rgba(59, 130, 246, 0.14)",
  ["--background" as string]: "#0B0F17",
  ["--foreground" as string]: "#F1F5F9",
  ["--card" as string]: "#121826",
  ["--card-foreground" as string]: "#F1F5F9",
  ["--popover" as string]: "#121826",
  ["--popover-foreground" as string]: "#F1F5F9",
  ["--secondary" as string]: "#1A2234",
  ["--muted" as string]: "#1A2234",
  ["--muted-foreground" as string]: "#94A3B8",
  ["--border" as string]: "rgba(148, 163, 184, 0.16)",
};

const ROLE_ALLOWED_SECTIONS: Record<DemoRole, Set<string>> = {
  OWNER: new Set([
    "home",
    "soldi",
    "liquidita",
    "fisco",
    "costi-fissi",
    "rimborsi",
    "ufficio",
    "riunioni",
    "riunioni-future",
    "riunioni-note",
    "archivio-video",
    "progetti",
    "monitor-braggio",
  ]),
  SEGRETERIA: new Set([
    "home",
    "fisco",
    "ufficio",
    "riunioni",
    "riunioni-future",
    "riunioni-note",
    "archivio-video",
  ]),
  TUTOR: new Set([
    "home",
    "riunioni",
    "riunioni-future",
    "riunioni-note",
    "archivio-video",
    "progetti",
    "monitor-braggio",
  ]),
};

type GenUiCardPayload =
  | { type: "rimborsi-km" }
  | { type: "f24" }
  | { type: "liquidita" }
  | { type: "video" }
  | { type: "riunioni" }
  | { type: "rbac-denied"; requested: string }
  | {
      type: "action-proposal";
      actionId: string;
      kind: "Archiviazione NAS" | "Compilazione esterna";
      title: string;
      attachment?: string;
      extractedMeta: string;
      nasPath: string;
      perimeter: string;
      output: string;
      addsTelegramTrip?: boolean;
      status: "pending" | "confirmed" | "cancelled";
    };

interface ChatMessage {
  id: string;
  sender: "user" | "jarvis";
  text: string;
  card?: GenUiCardPayload;
}

interface V5Process {
  id: string;
  title: string;
  nasPath: string;
  progress: number;
}

const PROMPT_SUGGESTIONS: Record<DemoRole, string[]> = {
  OWNER: [
    "Quanto ho maturato di rimborso km nel 2026?",
    "Quali F24 scadono a dicembre?",
    "Qual è la liquidità consolidata e il margine libero?",
    "Archivia la ricevuta Telegram A14 Rimini → Bologna",
  ],
  SEGRETERIA: [
    "Quali F24 di Genio sono in scadenza?",
    "Archivia la ricevuta Telegram A14 Rimini → Bologna",
    "Quali riunioni ci sono oggi e quante postazioni sono attive?",
    "Mostrami la liquidità consolidata (test RBAC)",
  ],
  TUTOR: [
    "Quali sessioni ci sono oggi?",
    "Cerca i video catalogati su holding e lezioni",
    "Cataloga la clip Zoom di oggi su NAS",
    "Quanto ho maturato di rimborso km? (test RBAC)",
  ],
};

const QUICK_FILES: Array<{
  id: string;
  label: string;
  roles: DemoRole[];
  promptText: string;
}> = [
  {
    id: "telegram_pedaggio.jpg",
    label: "telegram_pedaggio.jpg",
    roles: ["OWNER", "SEGRETERIA"],
    promptText: "Ho allegato telegram_pedaggio.jpg: estrai tratta e archivia su NAS",
  },
  {
    id: "F24_dicembre.pdf",
    label: "F24_dicembre.pdf",
    roles: ["OWNER"],
    promptText: "Ho allegato F24_dicembre.pdf: precompila bozza e archivia su NAS",
  },
  {
    id: "zoom_lezione.mp4",
    label: "zoom_lezione.mp4",
    roles: ["OWNER", "SEGRETERIA", "TUTOR"],
    promptText: "Ho allegato zoom_lezione.mp4: trascrivi e cataloga su NAS",
  },
];

const INITIAL_PROCESSES: V5Process[] = VIDEO_PIPELINE.jobs.slice(0, 2).map((j) => ({
  id: j.id,
  title: j.title,
  nasPath: "/NAS/Archivio_Video_Zoom/2026-12/",
  progress: j.progress,
}));

export default function V5PromptFirstPage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [role, setRole] = useState<DemoRole>("OWNER");
  const [viewMode, setViewMode] = useState<"chat" | "orbit" | "section">("orbit");
  const [focusedMacro, setFocusedMacro] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("rimborsi");

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [trasferteRows, setTrasferteRows] = useState<TrasfertaRow[]>(TRASFERTE_2026);
  const [processes, setProcesses] = useState<V5Process[]>(INITIAL_PROCESSES);
  const [processesOpen, setProcessesOpen] = useState(false);
  const [nasDraftPaths, setNasDraftPaths] = useState<Record<string, string>>({});
  const [recentDone, setRecentDone] = useState(false);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const isDark = theme === "dark";
  const allowedSections = ROLE_ALLOWED_SECTIONS[role];

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    const running = processes.some((p) => p.id.startsWith("AG-") && p.progress < 100);
    if (!running) return;
    const t = window.setInterval(() => {
      let finished = false;
      setProcesses((prev) =>
        prev.map((p) => {
          if (!p.id.startsWith("AG-") || p.progress >= 100) return p;
          const next = Math.min(100, p.progress + 40);
          if (next >= 100) finished = true;
          return { ...p, progress: next };
        }),
      );
      if (finished) setRecentDone(true);
    }, 1000);
    return () => window.clearInterval(t);
  }, [processes]);

  useEffect(() => {
    if (!recentDone) return;
    const t = window.setTimeout(() => setRecentDone(false), 2400);
    return () => window.clearTimeout(t);
  }, [recentDone]);

  const hasPendingCard = messages.some(
    (m) => m.card?.type === "action-proposal" && m.card.status === "pending",
  );
  const hasRunningAgent = processes.some((p) => p.id.startsWith("AG-") && p.progress < 100);
  const orbState: OrbState = hasRunningAgent
    ? "working"
    : hasPendingCard
      ? "composing"
      : recentDone
        ? "done"
        : "idle";

  const totalsTrasferte = useMemo(
    () => calcolaTotaliTrasferte(trasferteRows),
    [trasferteRows],
  );

  const buildJarvisReply = useCallback(
    (text: string): ChatMessage => {
      const q = text.toLowerCase();
      const id = `jv-${Date.now()}`;

      /* 1. Richieste di archiviazione / azione esterna / allegati */
      if (q.includes("telegram_pedaggio") || q.includes("ricevuta telegram") || q.includes("a14")) {
        if (role === "TUTOR") {
          return {
            id,
            sender: "jarvis",
            text: "Non posso registrare rimborsi chilometrici con questo profilo.",
            card: { type: "rbac-denied", requested: "Rimborsi trasferte" },
          };
        }
        const actionId = `act-${Date.now()}`;
        const path = "/NAS/Genio_SRL/Trasferte_2026/Telegram_OCR/";
        setNasDraftPaths((prev) => ({ ...prev, [actionId]: path }));
        return {
          id,
          sender: "jarvis",
          text: "Ho estratto tratta e pedaggio dalla ricevuta. Verifica la destinazione NAS e conferma per registrarla nei rimborsi 2026:",
          card: {
            type: "action-proposal",
            actionId,
            kind: "Archiviazione NAS",
            title: "Rimini Sud → Bologna S.Lazzaro (119 km + 15 km interni)",
            attachment: "telegram_pedaggio.jpg",
            extractedMeta: "Tariffa 0,608755 €/km = 81,57 € · Pedaggio 8,90 € · Totale 90,47 €",
            nasPath: path,
            perimeter: "GENIO_SRL",
            output: "Aggiorna Rimborsi 2026 + salva foto su NAS",
            addsTelegramTrip: true,
            status: "pending",
          },
        };
      }

      if (q.includes("f24_dicembre") || (q.includes("precompila") && q.includes("f24"))) {
        if (role !== "OWNER") {
          return {
            id,
            sender: "jarvis",
            text: "La precompilazione esterna F24 è riservata all'Owner.",
            card: { type: "rbac-denied", requested: "Compilazione F24" },
          };
        }
        const actionId = `act-${Date.now()}`;
        const path = "/NAS/Genio_SRL/F24_Adempimenti/2026-12/";
        setNasDraftPaths((prev) => ({ ...prev, [actionId]: path }));
        return {
          id,
          sender: "jarvis",
          text: "Ho preparato la bozza F24 di dicembre. Conferma per precompilare e salvare la ricevuta sul NAS:",
          card: {
            type: "action-proposal",
            actionId,
            kind: "Compilazione esterna",
            title: "Precompila delega F24 dicembre (8.240,00 €)",
            attachment: "F24_dicembre.pdf",
            extractedMeta: "Scadenza 16/12/2026 · IVA + contributi Genio S.r.l.",
            nasPath: path,
            perimeter: "GENIO_SRL",
            output: "Bozza esterna generata + PDF archiviato su NAS",
            status: "pending",
          },
        };
      }

      if (q.includes("zoom") || q.includes("cataloga") || q.includes("trascrivi")) {
        const actionId = `act-${Date.now()}`;
        const path = "/NAS/Archivio_Video_Zoom/2026-12/Lezioni/";
        setNasDraftPaths((prev) => ({ ...prev, [actionId]: path }));
        return {
          id,
          sender: "jarvis",
          text: "Pronto per avviare la pipeline Whisper e archiviare la clip nella cartella corretta del NAS:",
          card: {
            type: "action-proposal",
            actionId,
            kind: "Archiviazione NAS",
            title: "Trascrivi e indicizza clip Zoom (Whisper + FTS5)",
            attachment: "zoom_lezione.mp4",
            extractedMeta: "Argomenti rilevati: Holding, Bilancio · 48 min",
            nasPath: path,
            perimeter: "GENIO_SRL",
            output: "MP4 + trascrizione ricercabile al minuto",
            status: "pending",
          },
        };
      }

      /* 2. Domande informative sui dati reali */
      if (q.includes("rimborso") || q.includes("km") || q.includes("trasfert") || q.includes("chilometr")) {
        if (role !== "OWNER") {
          return {
            id,
            sender: "jarvis",
            text: "Accesso negato: i rimborsi chilometrici e i totali finanziari non sono visibili al tuo ruolo.",
            card: { type: "rbac-denied", requested: "Rimborsi chilometrici 2026" },
          };
        }
        return {
          id,
          sender: "jarvis",
          text: `Ecco il riepilogo aggiornato sulle ${trasferteRows.length} tratte 2026 (tariffa ACI ${TARIFFA_KM_ACI.toFixed(6).replace(".", ",")} €/km, +15 km interni/giorno):`,
          card: { type: "rimborsi-km" },
        };
      }

      if (q.includes("f24") || q.includes("scadenz") || q.includes("fisco")) {
        return {
          id,
          sender: "jarvis",
          text:
            role === "TUTOR"
              ? "Il ruolo Tutor non ha accesso alle scadenze fiscali."
              : role === "SEGRETERIA"
                ? "Ecco le scadenze F24 visibili al tuo profilo (solo perimetro Genio S.r.l.):"
                : "Ecco le prossime scadenze fiscali e amministrative in ordine di urgenza:",
          card: role === "TUTOR" ? { type: "rbac-denied", requested: "Scadenze F24" } : { type: "f24" },
        };
      }

      if (q.includes("liquid") || q.includes("cassa") || q.includes("margine") || q.includes("soldi")) {
        if (role !== "OWNER") {
          return {
            id,
            sender: "jarvis",
            text: "Zero-Access attivo (RNF-4): saldi bancari, consolidato e margine libero non escono dall'API per questo ruolo.",
            card: { type: "rbac-denied", requested: "Liquidità & Consolidato" },
          };
        }
        return {
          id,
          sender: "jarvis",
          text: "Situazione di cassa consolidata sui 4 perimetri (Genio, LBC, P.IVA, Privato):",
          card: { type: "liquidita" },
        };
      }

      if (q.includes("video") || q.includes("holding") || q.includes("archivio")) {
        return {
          id,
          sender: "jarvis",
          text: "Ho interrogato l'archivio video su NAS (Faster-Whisper + FTS5):",
          card: { type: "video" },
        };
      }

      if (q.includes("riunion") || q.includes("postazion") || q.includes("ufficio") || q.includes("session")) {
        return {
          id,
          sender: "jarvis",
          text: "Ecco il quadro operativo di oggi tra studio e Zoom:",
          card: { type: "riunioni" },
        };
      }

      /* 3. Fallback generico verso azione NAS */
      const actionId = `act-${Date.now()}`;
      const path = "/NAS/Genio_SRL/Inbox_AI/";
      setNasDraftPaths((prev) => ({ ...prev, [actionId]: path }));
      return {
        id,
        sender: "jarvis",
        text: "Posso eseguire questa richiesta e archiviare l'output sul NAS. Conferma il percorso prima di procedere:",
        card: {
          type: "action-proposal",
          actionId,
          kind: "Archiviazione NAS",
          title: text,
          extractedMeta: `Ruolo esecutore: ${role} · Instradamento automatico`,
          nasPath: path,
          perimeter: role === "TUTOR" ? "TUTOR" : "GENIO_SRL",
          output: "Esecuzione completata + salvataggio ricevuta su NAS",
          status: "pending",
        },
      };
    },
    [role, trasferteRows.length],
  );

  const sendPrompt = useCallback(
    (rawText: string) => {
      const clean = rawText.trim();
      if (!clean) return;
      const userMsg: ChatMessage = {
        id: `usr-${Date.now()}`,
        sender: "user",
        text: clean,
      };
      const jarvisMsg = buildJarvisReply(clean);
      setMessages((prev) => [...prev, userMsg, jarvisMsg]);
      setInput("");
      setViewMode("chat");
    },
    [buildJarvisReply],
  );

  const handleConfirmAction = (msgId: string, card: Extract<GenUiCardPayload, { type: "action-proposal" }>) => {
    const finalPath = nasDraftPaths[card.actionId]?.trim() || card.nasPath;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.card?.type === "action-proposal"
          ? { ...m, card: { ...m.card, nasPath: finalPath, status: "confirmed" } }
          : m,
      ),
    );

    const newProc: V5Process = {
      id: `AG-${Date.now().toString().slice(-4)}`,
      title: card.title,
      nasPath: finalPath,
      progress: 25,
    };
    setProcesses((prev) => [newProc, ...prev].slice(0, 6));

    if (card.addsTelegramTrip) {
      const newTrip: TrasfertaRow = {
        id: `TG-${Date.now()}`,
        rowNum: trasferteRows.length + 4,
        who: "LUCA",
        partenzaData: "05/12",
        arrivoData: "05/12",
        cittaPartenza: "Rimini Sud",
        cittaArrivo: "Bologna S.Lazzaro",
        kmMaps: 119,
        kmInterni: 15,
        giorniTrasferta: 1,
        pedaggio: 8.9,
        cibo: 0,
        alloggio: 0,
        extra: 0,
        evento: "Foto ricevuta Telegram (A14)",
        esclusaKm: false,
        source: "telegram-photo",
      };
      setTrasferteRows((prev) => [newTrip, ...prev]);
    }
  };

  const handleCancelAction = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.card?.type === "action-proposal"
          ? { ...m, card: { ...m.card, status: "cancelled" } }
          : m,
      ),
    );
  };

  const openSection = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    setViewMode("section");
  }, []);

  const activeProcessCount = processes.filter((p) => p.progress < 100).length;
  const visibleQuickFiles = useMemo(
    () => QUICK_FILES.filter((f) => f.roles.includes(role)),
    [role],
  );
  const parentMacro = useMemo(() => {
    const parentId = NAV_PARENT_OF[activeSection] ?? activeSection;
    return NAV_TREE.find((s) => s.id === parentId) ?? null;
  }, [activeSection]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={isDark ? DARK_THEME_VARS : undefined}
        className={cn(
          "flex h-screen flex-col overflow-hidden bg-[var(--jv-bg)] text-[var(--jv-ink)] transition-colors duration-200",
          isDark && "dark",
        )}
      >
        {/* TopBar minimale */}
        <header className="relative z-30 flex h-[56px] shrink-0 items-center justify-between gap-2 border-b border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 md:px-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setViewMode("chat")}
              className="flex items-center gap-2 rounded-full pr-2 text-left transition-opacity hover:opacity-85"
            >
              <V4ThinkingOrb state={orbState} size={24} />
              <span className="text-[14px] font-semibold tracking-tight text-[var(--jv-ink)]">
                JARVIS
              </span>
            </button>
            <span className="hidden rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2 py-0.5 text-[11px] text-[var(--jv-text-dim)] sm:inline-block">
              {orbStateLabel(orbState)}
            </span>

            {messages.length > 0 && viewMode === "chat" && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] font-medium text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]"
              >
                <Plus className="h-3 w-3" aria-hidden />
                <span className="hidden sm:inline">Nuova</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Switch Ruolo RBAC */}
            <div
              role="group"
              aria-label="Ruolo attivo"
              className="hidden items-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] p-0.5 md:flex"
            >
              {(["OWNER", "SEGRETERIA", "TUTOR"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setFocusedMacro(null);
                  }}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    role === r
                      ? "bg-[var(--jv-cobalt)] text-white"
                      : "text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Pulsante Chat JARVIS / Torna all'Orbita */}
            <button
              type="button"
              onClick={() =>
                setViewMode((v) => (v === "chat" ? "orbit" : "chat"))
              }
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium transition-colors",
                viewMode === "chat"
                  ? "border-[var(--jv-cobalt)] bg-[var(--jv-cobalt)] text-white"
                  : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]/60",
              )}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden />
              <span>{viewMode === "chat" ? "Orbita" : "Chat JARVIS"}</span>
            </button>

            {/* Popover Processi */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProcessesOpen((v) => !v)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 text-[11.5px] font-medium text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]/60"
              >
                <Activity className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
                <span className="jv-num">{activeProcessCount}</span>
              </button>

              {processesOpen && (
                <div className="absolute right-0 top-10 z-40 w-[300px] rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between border-b border-[var(--jv-border)] pb-2">
                    <span className="text-[12px] font-semibold text-[var(--jv-ink)]">
                      Processi in corso ({activeProcessCount})
                    </span>
                    <span className="jv-num text-[10.5px] text-[var(--jv-text-faint)]">
                      NAS {VIDEO_PIPELINE.storageUsed} TB
                    </span>
                  </div>
                  <div className="space-y-2">
                    {processes.map((p) => {
                      const done = p.progress >= 100;
                      return (
                        <div
                          key={p.id}
                          className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11.5px]">
                            <span className="truncate font-medium text-[var(--jv-ink)]">
                              {p.title}
                            </span>
                            <span
                              className={cn(
                                "jv-num shrink-0 font-semibold",
                                done ? "text-emerald-500" : "text-[var(--jv-cobalt)]",
                              )}
                            >
                              {done ? "Archiviato" : `${p.progress}%`}
                            </span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--jv-surface)]">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                done ? "bg-emerald-500" : "bg-[var(--jv-cobalt)]",
                              )}
                              style={{ width: `${p.progress}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Toggle Tema */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={isDark ? "Passa al tema chiaro" : "Passa al tema scuro"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]/60"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-[var(--jv-amber)]" aria-hidden />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
              )}
            </button>
          </div>
        </header>

        {/* Corpo principale */}
        {viewMode === "orbit" ? (
          <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-4">
            <div className="mx-auto flex w-full max-w-[540px] flex-col gap-3">
              <V3OrbitalCore
                focusedMacro={focusedMacro}
                onFocusMacro={setFocusedMacro}
                onOpenSection={(id) => openSection(id)}
                activeJobsCount={activeProcessCount}
                role={role}
                allowedSections={allowedSections}
                isDark={isDark}
                orbState={orbState}
                onOpenChat={() => setViewMode("chat")}
              />
              <p className="text-center text-[11.5px] text-[var(--jv-text-faint)]">
                Clicca il centro per parlare con JARVIS · Clicca un ramo per aprire le sottosezioni
              </p>
            </div>
          </main>
        ) : viewMode === "section" ? (
          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jv-border)] pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode("orbit")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                    <span>Torna all&apos;Orbita</span>
                  </button>

                  <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-[12px] sm:flex">
                    {parentMacro && (
                      <>
                        <span className="text-[var(--jv-text-dim)]">{parentMacro.label}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
                      </>
                    )}
                    <span className="font-semibold text-[var(--jv-ink)]">
                      {SECTION_META[activeSection]?.label ?? activeSection}
                    </span>
                  </nav>
                </div>

                {parentMacro && parentMacro.subs.length > 1 && allowedSections.has(activeSection) && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {parentMacro.subs
                      .filter((s) => allowedSections.has(s.id))
                      .map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setActiveSection(sub.id)}
                          className={cn(
                            "rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
                            sub.id === activeSection
                              ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] text-[var(--jv-cobalt)]"
                              : "border-[var(--jv-border)] bg-[var(--jv-surface)] text-[var(--jv-text-dim)]",
                          )}
                        >
                          {sub.label}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {allowedSections.has(activeSection) ? (
                <div className="rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)]">
                  <SectionWindowBody
                    key={activeSection}
                    id={activeSection}
                    onNavigate={(id) => openSection(id)}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-10 text-center">
                  <ShieldAlert className="h-10 w-10 text-[var(--jv-amber)]" aria-hidden />
                  <h2 className="mt-3 text-[17px] font-semibold text-[var(--jv-ink)]">
                    Accesso non autorizzato (RBAC · 403)
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--jv-text-dim)]">
                    Il ruolo <strong>{role}</strong> non può accedere a questa sezione.
                  </p>
                </div>
              )}
            </div>
          </main>
        ) : (
          /* Vista Chat Conversational-First */
          <main className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                {/* Switch ruolo mobile */}
                <div className="flex items-center justify-between md:hidden">
                  <span className="jv-label">Ruolo:</span>
                  <div className="flex items-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] p-0.5">
                    {(["OWNER", "SEGRETERIA", "TUTOR"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                          role === r ? "bg-[var(--jv-cobalt)] text-white" : "text-[var(--jv-text-dim)]",
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {messages.length === 0 ? (
                  <div className="flex flex-col items-center pt-8 text-center sm:pt-14">
                    <V4ThinkingOrb state={orbState} size={64} />
                    <h1 className="mt-4 text-[24px] font-semibold tracking-tight text-[var(--jv-ink)]">
                      Dimmi cosa archiviare o controllare.
                    </h1>
                    <p className="mt-1.5 max-w-[52ch] text-[13.5px] text-[var(--jv-text-dim)]">
                      Scrivi in linguaggio naturale o invia una ricevuta/file: estraggo i dati,
                      li archivio sul NAS e ti rispondo con i numeri reali ({role}).
                    </p>

                    {/* Form centrale iniziale */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendPrompt(input);
                      }}
                      className="mt-6 flex w-full items-center gap-2 rounded-2xl border border-[var(--jv-border-strong)] bg-[var(--jv-surface)] p-2 shadow-lg"
                    >
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Es. Quanto ho maturato di rimborso km nel 2026?"
                        className="h-10 min-w-0 flex-1 bg-transparent px-3 text-[13.5px] text-[var(--jv-ink)] outline-none placeholder:text-[var(--jv-text-faint)]"
                      />
                      <button
                        type="submit"
                        aria-label="Invia a JARVIS"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-cobalt)] text-white transition-opacity hover:opacity-90"
                      >
                        <SendHorizontal className="h-4 w-4" aria-hidden />
                      </button>
                    </form>

                    {/* Allegati rapidi simulati (Telegram / F24 / Zoom) */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11.5px] text-[var(--jv-text-faint)]">
                        <Paperclip className="h-3.5 w-3.5" aria-hidden />
                        Allega rapido:
                      </span>
                      {visibleQuickFiles.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => sendPrompt(f.promptText)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1 text-[11.5px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]"
                        >
                          {f.id.includes("telegram") ? (
                            <Camera className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                          ) : (
                            <FileText className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                          )}
                          <span className="jv-num">{f.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* 4 Prompt suggeriti */}
                    <div className="mt-6 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                      {PROMPT_SUGGESTIONS[role].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => sendPrompt(s)}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--jv-border)] bg-[var(--jv-surface)]/80 px-3.5 py-2.5 text-left text-[12.5px] text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/60"
                        >
                          <span className="line-clamp-1">{s}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--jv-text-faint)]" aria-hidden />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex flex-col gap-2",
                          msg.sender === "user" ? "items-end" : "items-start",
                        )}
                      >
                        <div
                          className={cn(
                            "max-w-[90%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed",
                            msg.sender === "user"
                              ? "bg-[var(--jv-cobalt)] text-white"
                              : "border border-[var(--jv-border)] bg-[var(--jv-surface)] text-[var(--jv-ink)]",
                          )}
                        >
                          {msg.text}
                        </div>

                        {/* Generative UI Cards */}
                        {msg.card?.type === "rimborsi-km" && (
                          <div className="w-full rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold text-[var(--jv-ink)]">
                                Rimborsi Chilometrici 2026 ({trasferteRows.length} tratte)
                              </span>
                              <button
                                type="button"
                                onClick={() => openSection("rimborsi")}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--jv-cobalt)] hover:underline"
                              >
                                <span>Apri registro completo</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                              </button>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">Rimborso KM</p>
                                <div className="jv-num mt-0.5 text-[16px] font-bold text-[var(--jv-cobalt)]">
                                  <NumberFlow
                                    value={totalsTrasferte.rimborsoKm}
                                    locales="it-IT"
                                    format={{ style: "currency", currency: "EUR", minimumFractionDigits: 2 }}
                                  />
                                </div>
                              </div>
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">KM Totali</p>
                                <p className="jv-num mt-0.5 text-[16px] font-bold text-[var(--jv-ink)]">
                                  {fmtNum(totalsTrasferte.kmTotali)} km
                                </p>
                              </div>
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">Pedaggi</p>
                                <p className="jv-num mt-0.5 text-[16px] font-bold text-[var(--jv-ink)]">
                                  {fmtEUR(totalsTrasferte.pedaggi)}
                                </p>
                              </div>
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">Totale complessivo</p>
                                <p className="jv-num mt-0.5 text-[16px] font-bold text-emerald-500">
                                  {fmtEUR(totalsTrasferte.totaleComplessivo)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {msg.card?.type === "f24" && (
                          <div className="w-full rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jv-ink)]">
                                <Receipt className="h-4 w-4 text-[var(--jv-amber)]" aria-hidden />
                                Scadenze F24 &amp; Adempimenti
                              </span>
                              <button
                                type="button"
                                onClick={() => openSection("fisco")}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--jv-cobalt)] hover:underline"
                              >
                                <span>Apri Fisco</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                              </button>
                            </div>
                            <div className="mt-3 space-y-2">
                              {DEADLINES.filter((d) =>
                                role === "SEGRETERIA" ? d.entity === "GENIO_SRL" : true,
                              )
                                .slice(0, 4)
                                .map((d) => (
                                  <div
                                    key={d.id}
                                    className="flex items-center justify-between rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2 text-[12px]"
                                  >
                                    <div>
                                      <p className="font-medium text-[var(--jv-ink)]">{d.title}</p>
                                      <p className="text-[11px] text-[var(--jv-text-dim)]">
                                        {d.entityShort} · scad. {d.due} ({d.daysLeft} gg)
                                      </p>
                                    </div>
                                    <span className="jv-num font-semibold text-[var(--jv-amber-ink)]">
                                      {fmtEUR(d.amount)}
                                    </span>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        {msg.card?.type === "liquidita" && (
                          <div className="w-full rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jv-ink)]">
                                <Landmark className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                                Liquidità Consolidata (4 Perimetri)
                              </span>
                              <button
                                type="button"
                                onClick={() => openSection("liquidita")}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--jv-cobalt)] hover:underline"
                              >
                                <span>Apri Liquidità</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                              </button>
                            </div>
                            <div className="mt-3 grid grid-cols-3 gap-2.5">
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">Saldo cassa</p>
                                <p className="jv-num mt-0.5 text-[15px] font-bold text-[var(--jv-ink)]">
                                  {fmtEUR(FINANCE_BY_ENTITY.TUTTI.saldo)}
                                </p>
                              </div>
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">Uscite certe</p>
                                <p className="jv-num mt-0.5 text-[15px] font-bold text-[var(--jv-amber-ink)]">
                                  -{fmtEUR(FINANCE_BY_ENTITY.TUTTI.usciteCerte)}
                                </p>
                              </div>
                              <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5">
                                <p className="text-[10.5px] text-[var(--jv-text-faint)]">Margine libero</p>
                                <p className="jv-num mt-0.5 text-[15px] font-bold text-emerald-500">
                                  {fmtEUR(FINANCE_BY_ENTITY.TUTTI.margineLibero)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {msg.card?.type === "video" && (
                          <div className="w-full rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jv-ink)]">
                                <Film className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                                Archivio Video NAS ({VIDEO_PIPELINE.catalogati} catalogati)
                              </span>
                              <button
                                type="button"
                                onClick={() => openSection("archivio-video")}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--jv-cobalt)] hover:underline"
                              >
                                <span>Apri lettore &amp; trascrizioni</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                              </button>
                            </div>
                            <p className="mt-2 text-[12px] text-[var(--jv-text-dim)]">
                              Storage utilizzato: <span className="jv-num font-semibold text-[var(--jv-ink)]">{VIDEO_PIPELINE.storageUsed} / {VIDEO_PIPELINE.storageTotal} TB</span> · {VIDEO_PIPELINE.inCoda} clip in coda di trascrizione.
                            </p>
                          </div>
                        )}

                        {msg.card?.type === "riunioni" && (
                          <div className="w-full rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jv-ink)]">
                                <CalendarClock className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                                Riunioni di oggi ({MEETINGS_TODAY.length}) · {OPERATIONS.postazioniAttive}/{OPERATIONS.postazioniTotali} postazioni
                              </span>
                              <button
                                type="button"
                                onClick={() => openSection("riunioni-future")}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--jv-cobalt)] hover:underline"
                              >
                                <span>Apri Agenda</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                              </button>
                            </div>
                            <div className="mt-3 space-y-1.5">
                              {MEETINGS_TODAY.map((m) => (
                                <div
                                  key={m.id}
                                  className="flex items-center justify-between rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2 text-[12px]"
                                >
                                  <span className="font-medium text-[var(--jv-ink)]">
                                    {m.time} · {m.title}
                                  </span>
                                  <span className="text-[11px] text-[var(--jv-text-dim)]">
                                    {m.tutor} ({m.place})
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {msg.card?.type === "rbac-denied" && (
                          <div className="flex w-full items-center gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--jv-amber)_45%,transparent)] bg-[color-mix(in_oklab,var(--jv-amber)_10%,transparent)] p-3.5">
                            <ShieldAlert className="h-5 w-5 shrink-0 text-[var(--jv-amber)]" aria-hidden />
                            <div className="text-[12px]">
                              <p className="font-semibold text-[var(--jv-ink)]">
                                RBAC · Zero-Access ({role})
                              </p>
                              <p className="text-[var(--jv-text-dim)]">
                                Sezione <strong>{msg.card.requested}</strong> esclusa lato server per questo ruolo.
                              </p>
                            </div>
                          </div>
                        )}

                        {msg.card?.type === "action-proposal" && (
                          <div className="w-full rounded-2xl border border-[color-mix(in_oklab,var(--jv-amber)_45%,transparent)] bg-[var(--jv-surface)] p-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="jv-label !text-[var(--jv-amber-ink)]">
                                {msg.card.kind} ·{" "}
                                {msg.card.status === "pending"
                                  ? "Conferma richiesta"
                                  : msg.card.status === "confirmed"
                                    ? "Eseguita"
                                    : "Annullata"}
                              </span>
                              <span className="jv-num rounded bg-[var(--jv-inset)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--jv-ink)]">
                                {msg.card.perimeter}
                              </span>
                            </div>

                            <p className="mt-1.5 text-[13.5px] font-semibold text-[var(--jv-ink)]">
                              {msg.card.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[var(--jv-text-dim)]">
                              {msg.card.extractedMeta}
                            </p>

                            <div className="mt-3 space-y-2">
                              <label className="block">
                                <span className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[var(--jv-text-dim)]">
                                  <FolderUp className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
                                  Destinazione NAS:
                                </span>
                                <input
                                  type="text"
                                  disabled={msg.card.status !== "pending"}
                                  value={nasDraftPaths[msg.card.actionId] ?? msg.card.nasPath}
                                  onChange={(e) => {
                                    const aId = msg.card?.type === "action-proposal" ? msg.card.actionId : "";
                                    if (aId) {
                                      setNasDraftPaths((prev) => ({ ...prev, [aId]: e.target.value }));
                                    }
                                  }}
                                  className="jv-num h-8 w-full rounded-lg border border-[var(--jv-border-strong)] bg-[var(--jv-inset)] px-2.5 text-[11.5px] text-[var(--jv-ink)] outline-none focus:border-[var(--jv-cobalt)] disabled:opacity-70"
                                />
                              </label>
                              <p className="flex items-center gap-1.5 text-[11.5px] text-[var(--jv-text-dim)]">
                                <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden />
                                <span>{msg.card.output}</span>
                              </p>
                            </div>

                            {msg.card.status === "pending" ? (
                              <div className="mt-3 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (msg.card?.type === "action-proposal") {
                                      handleConfirmAction(msg.id, msg.card);
                                    }
                                  }}
                                  className="rounded-lg bg-[var(--jv-cobalt)] px-4 py-1.5 text-[12px] font-semibold text-white hover:opacity-90"
                                >
                                  Conferma &amp; Archivia
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCancelAction(msg.id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]"
                                >
                                  <Ban className="h-3.5 w-3.5" aria-hidden />
                                  <span>Annulla</span>
                                </button>
                              </div>
                            ) : msg.card.status === "confirmed" ? (
                              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-500">
                                <span className="inline-flex items-center gap-1.5 font-medium">
                                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                                  Azione confermata e inviata al NAS
                                </span>
                                {msg.card.addsTelegramTrip && (
                                  <button
                                    type="button"
                                    onClick={() => openSection("rimborsi")}
                                    className="font-semibold underline"
                                  >
                                    Vedi in Rimborsi
                                  </button>
                                )}
                              </div>
                            ) : (
                              <p className="mt-2 text-[11.5px] text-[var(--jv-text-faint)]">
                                Azione annullata. Nessuna modifica applicata.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={threadEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Barra input fissa in basso quando la conversazione è iniziata */}
            {messages.length > 0 && (
              <div className="shrink-0 border-t border-[var(--jv-border)] bg-[var(--jv-surface)]/95 px-4 py-3 backdrop-blur">
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {visibleQuickFiles.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => sendPrompt(f.promptText)}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-0.5 text-[11px] text-[var(--jv-text-dim)] hover:border-[var(--jv-cobalt)] hover:text-[var(--jv-ink)]"
                      >
                        <Paperclip className="h-2.5 w-2.5" aria-hidden />
                        <span className="jv-num">{f.label}</span>
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendPrompt(input);
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2 py-1.5"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Chiedi a JARVIS o ordina un'archiviazione sul NAS…"
                      className="h-8 min-w-0 flex-1 bg-transparent px-2 text-[13px] text-[var(--jv-ink)] outline-none placeholder:text-[var(--jv-text-faint)]"
                    />
                    <button
                      type="submit"
                      aria-label="Invia"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--jv-cobalt)] text-white"
                    >
                      <SendHorizontal className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </form>
                </div>
              </div>
            )}
          </main>
        )}
      </div>
    </MotionConfig>
  );
}
