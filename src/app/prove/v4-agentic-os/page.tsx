"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import NumberFlow from "@number-flow/react";
import { MotionConfig } from "motion/react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Ban,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Command,
  FileCheck2,
  FileText,
  FolderKanban,
  FolderOpen,
  FolderTree,
  FolderUp,
  HardDrive,
  Home,
  Landmark,
  Lock,
  Menu,
  Moon,
  Paperclip,
  Search,
  SendHorizontal,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Sidebar, MobileSidebar } from "@/components/jarvis/sidebar";
import { SectionWindowBody } from "@/components/jarvis/section-window";
import { SECTION_META } from "@/components/jarvis/section-panels";
import { AssistantDrawer } from "@/components/jarvis/assistant-drawer";
import { CommandPalette } from "@/components/jarvis/command-palette";
import {
  NAS_PATH_OF_MACRO,
  NAS_PATH_OF_SECTION,
  type DemoRole,
} from "@/components/prove/v3-orbital-core";
import {
  orbStateLabel,
  V4ThinkingOrb,
  type OrbState,
} from "@/components/prove/v4-thinking-orb";
import {
  NAV_PARENT_OF,
  NAV_TREE,
  VIDEO_PIPELINE,
} from "@/lib/jarvis/data";
import { cn } from "@/lib/utils";

/*
  ── V4 · JARVIS Agentic OS ─────────────────────────────────────────────
  Stack integrato:
  · DESIGN.md (Brand File: Dark Executive + Light toggle, token --jv-*)
  · Thinking Orb (stati semantici idle / composing / working / done)
  · Orbita ricorsiva (il ramo scelto diventa il nuovo nucleo centrale)
  · GenUI Action Card (OpenUI-style) con allegati rapidi e path NAS editabile
  · Processi Live con micro-KPI NumberFlow e step espandibili al click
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
  ["--sidebar" as string]: "#121826",
  ["--sidebar-foreground" as string]: "#F1F5F9",
  ["--sidebar-border" as string]: "rgba(148, 163, 184, 0.16)",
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

const MACRO_ICONS: Record<string, LucideIcon> = {
  soldi: Landmark,
  ufficio: Users,
  riunioni: Video,
  progetti: FolderKanban,
};

interface GenUiDraft {
  id: string;
  kind: "Archiviazione NAS" | "Compilazione esterna";
  title: string;
  attachment?: string;
  extractedMeta: string;
  nasPath: string;
  perimeter: string;
  output: string;
}

interface V4Job {
  id: string;
  title: string;
  progress: number;
  nasPath: string;
  perimeter: string;
  steps: string[];
}

const SAMPLE_ATTACHMENTS: Array<{
  id: string;
  file: string;
  roles: DemoRole[];
  draft: GenUiDraft;
}> = [
  {
    id: "att-scontrino",
    file: "scontrino_hotel.jpg",
    roles: ["OWNER", "SEGRETERIA"],
    draft: {
      id: "draft-scontrino",
      kind: "Archiviazione NAS",
      title: "Estrai OCR scontrino trasferta & aggiorna nota spese",
      attachment: "scontrino_hotel.jpg",
      extractedMeta: "Importo rilevato: 118,00 € · Data: 03/12/2026 · Categoria: Trasferta",
      nasPath: "/NAS/Genio_SRL/Note_Spese_OCR/2026-12/",
      perimeter: "GENIO_SRL",
      output: "Riga Da verificare + allegato archiviato su NAS",
    },
  },
  {
    id: "att-f24",
    file: "F24_dicembre.pdf",
    roles: ["OWNER"],
    draft: {
      id: "draft-f24",
      kind: "Compilazione esterna",
      title: "Precompila delega F24 & archivia ricevuta in Fisco",
      attachment: "F24_dicembre.pdf",
      extractedMeta: "Tributo IVA + INPS · Scadenza: 16/12/2026 · 8.240,00 €",
      nasPath: "/NAS/Genio_SRL/F24_Adempimenti/2026-12/",
      perimeter: "GENIO_SRL",
      output: "Bozza pagamento esterna + ricevuta PDF su NAS",
    },
  },
  {
    id: "att-zoom",
    file: "zoom_lezione.mp4",
    roles: ["OWNER", "SEGRETERIA", "TUTOR"],
    draft: {
      id: "draft-zoom",
      kind: "Archiviazione NAS",
      title: "Trascrivi lezione (Whisper) & indicizza per ricerca",
      attachment: "zoom_lezione.mp4",
      extractedMeta: "Durata: 48 min · Rilevati argomenti: Holding, Bilancio",
      nasPath: "/NAS/Archivio_Video_Zoom/2026-12/Lezioni/",
      perimeter: "GENIO_SRL",
      output: "MP4 catalogato + trascrizione FTS5 + timestamp AI",
    },
  },
  {
    id: "att-telegram-km",
    file: "telegram_pedaggio.jpg",
    roles: ["OWNER", "SEGRETERIA"],
    draft: {
      id: "draft-telegram-km",
      kind: "Archiviazione NAS",
      title: "Estrai tratta & pedaggio da foto Telegram → Rimborsi 2026",
      attachment: "telegram_pedaggio.jpg",
      extractedMeta: "Rimini Sud → Bologna S.Lazzaro · 119 km + 15 km interni (0,608755 €/km) = 81,57 € + 8,90 € pedaggio",
      nasPath: "/NAS/Genio_SRL/Trasferte_2026/Telegram_OCR/",
      perimeter: "GENIO_SRL",
      output: "Riga aggiunta a Trasferte 2026 + ricevuta su NAS",
    },
  },
];

const INITIAL_V4_JOBS: V4Job[] = VIDEO_PIPELINE.jobs.slice(0, 3).map((j) => ({
  id: j.id,
  title: j.title,
  progress: j.progress,
  nasPath: "/NAS/Archivio_Video_Zoom/2026-12/",
  perimeter: "GENIO_SRL",
  steps: [
    "1. Acquisizione sorgente da Inbox",
    "2. Trascrizione audio Faster-Whisper",
    "3. Indicizzazione FTS5 & tag perimetro",
    "4. Archiviazione definitiva su NAS",
  ],
}));

function polarPercent(angleDeg: number, radiusPct: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    left: `${(50 + radiusPct * Math.cos(rad)).toFixed(2)}%`,
    top: `${(50 + radiusPct * Math.sin(rad)).toFixed(2)}%`,
  };
}

function polarSvg(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: (cx + r * Math.cos(rad)).toFixed(2),
    y: (cy + r * Math.sin(rad)).toFixed(2),
  };
}

function useIsWide() {
  const [isWide, setIsWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1536px)");
    const update = () => setIsWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isWide;
}

export default function V4AgenticOsPage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [role, setRole] = useState<DemoRole>("OWNER");
  const [focusedMacro, setFocusedMacro] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [prompt, setPrompt] = useState("");
  const [draft, setDraft] = useState<GenUiDraft | null>(null);
  const [editableNasPath, setEditableNasPath] = useState("");
  const [jobs, setJobs] = useState<V4Job[]>(INITIAL_V4_JOBS);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [recentDone, setRecentDone] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const isWide = useIsWide();

  useEffect(() => {
    if (role !== "OWNER") {
      setAssistantOpen(false);
    } else {
      setAssistantOpen(isWide);
    }
  }, [role, isWide]);

  /* Avanzamento simulato per job lanciati dal Dispatcher */
  useEffect(() => {
    const hasRunning = jobs.some((j) => j.id.startsWith("AG-") && j.progress < 100);
    if (!hasRunning) return;
    const timer = window.setInterval(() => {
      let justCompleted = false;
      setJobs((prev) =>
        prev.map((j) => {
          if (!j.id.startsWith("AG-") || j.progress >= 100) return j;
          const nextProg = Math.min(100, j.progress + 38);
          if (nextProg >= 100) justCompleted = true;
          return { ...j, progress: nextProg };
        }),
      );
      if (justCompleted) {
        setRecentDone(true);
      }
    }, 1100);
    return () => window.clearInterval(timer);
  }, [jobs]);

  useEffect(() => {
    if (!recentDone) return;
    const t = window.setTimeout(() => setRecentDone(false), 2600);
    return () => window.clearTimeout(t);
  }, [recentDone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        const t = e.target as HTMLElement | null;
        if (t?.closest?.('[role="menu"],[role="dialog"],[role="listbox"]')) return;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if (activeSection !== "home") setActiveSection("home");
        else if (focusedMacro) setFocusedMacro(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeSection, focusedMacro]);

  const openDraft = useCallback((nextDraft: GenUiDraft) => {
    setDraft(nextDraft);
    setEditableNasPath(nextDraft.nasPath);
    setRecentDone(false);
  }, []);

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = prompt.trim();
    if (!clean) return;
    const targetPath = focusedMacro
      ? (NAS_PATH_OF_MACRO[focusedMacro] ?? "/NAS/Inbox_AI/")
      : "/NAS/Genio_SRL/Inbox_AI/";
    openDraft({
      id: `custom-${Date.now()}`,
      kind: /compil|invia|bozza/i.test(clean) ? "Compilazione esterna" : "Archiviazione NAS",
      title: clean,
      extractedMeta: "Comando libero interpretato · Pronto per instradamento",
      nasPath: targetPath,
      perimeter: role === "TUTOR" ? "TUTOR" : "GENIO_SRL",
      output: "Esecuzione agentica + salvataggio log su NAS",
    });
  };

  const handleExecuteDraft = () => {
    if (!draft) return;
    const finalPath = editableNasPath.trim() || draft.nasPath;
    const newJobId = `AG-${Date.now().toString().slice(-4)}`;
    const newJob: V4Job = {
      id: newJobId,
      title: draft.title,
      progress: 24,
      nasPath: finalPath,
      perimeter: draft.perimeter,
      steps: [
        `1. Lettura input${draft.attachment ? ` (${draft.attachment})` : ""}`,
        `2. Verifica permessi RBAC (${role})`,
        `3. Scrittura e rinomina in ${finalPath}`,
        "4. Indicizzazione e conferma audit",
      ],
    };
    setJobs((prev) => [newJob, ...prev].slice(0, 5));
    setExpandedJobId(newJobId);
    setDraft(null);
    setPrompt("");
  };

  const navigate = useCallback((id: string) => {
    if (id === "home") {
      setActiveSection("home");
      return;
    }
    const macro = NAV_TREE.find((s) => s.id === id);
    if (macro) {
      if (macro.subs.length > 0) {
        setFocusedMacro(macro.id);
        setActiveSection("home");
      } else {
        setActiveSection(macro.id);
      }
      return;
    }
    if (NAV_PARENT_OF[id]) {
      setFocusedMacro(NAV_PARENT_OF[id]);
      setActiveSection(id);
    }
  }, []);

  const allowedSections = ROLE_ALLOWED_SECTIONS[role];
  const isSectionAllowed = allowedSections.has(activeSection);
  const activeMacroObj = useMemo(
    () => (focusedMacro ? NAV_TREE.find((m) => m.id === focusedMacro) ?? null : null),
    [focusedMacro],
  );
  const parentMacro = useMemo(() => {
    if (activeSection === "home") return null;
    const parentId = NAV_PARENT_OF[activeSection] ?? activeSection;
    return NAV_TREE.find((s) => s.id === parentId) ?? null;
  }, [activeSection]);
  const activeMeta = activeSection !== "home" ? SECTION_META[activeSection] : null;

  /* Stato live del Thinking Orb */
  const hasRunningAgent = jobs.some((j) => j.id.startsWith("AG-") && j.progress < 100);
  const orbState: OrbState = hasRunningAgent
    ? "working"
    : draft
      ? "composing"
      : recentDone
        ? "done"
        : "idle";

  const activeCount = jobs.filter((j) => j.progress < 100).length;
  const completedCount = jobs.filter((j) => j.progress >= 100).length + VIDEO_PIPELINE.completatiOggi;

  const orbitNodes = useMemo(() => {
    if (!activeMacroObj) {
      const angles = [-45, 45, 135, 225];
      return NAV_TREE.map((macro, idx) => {
        const hasSubs = macro.subs.length > 0;
        const allowed = hasSubs
          ? macro.subs.some((s) => allowedSections.has(s.id))
          : allowedSections.has(macro.id);
        return {
          id: macro.id,
          label: macro.label,
          subLabel: hasSubs ? `${macro.subs.length} sottosezioni` : "Sezione diretta",
          angle: angles[idx % angles.length],
          allowed,
          isMacro: true,
          hasSubs,
        };
      });
    }

    const subs = activeMacroObj.subs;
    const step = 360 / Math.max(subs.length, 1);
    const startAngle = subs.length === 1 ? 0 : subs.length === 3 ? -60 : -45;
    return subs.map((sub, idx) => ({
      id: sub.id,
      label: sub.label,
      subLabel: sub.badge ? `${sub.badge} elementi` : "Apri vista",
      angle: startAngle + idx * step,
      allowed: allowedSections.has(sub.id),
      isMacro: false,
      hasSubs: false,
    }));
  }, [activeMacroObj, allowedSections]);

  const nasFolders = useMemo(() => {
    if (activeMacroObj && activeMacroObj.subs.length > 0) {
      return activeMacroObj.subs
        .filter((s) => allowedSections.has(s.id))
        .map((s) => ({
          id: s.id,
          label: s.label,
          path: NAS_PATH_OF_SECTION[s.id] ?? "/NAS/",
        }));
    }
    return NAV_TREE.filter((m) =>
      m.subs.length > 0
        ? m.subs.some((s) => allowedSections.has(s.id))
        : allowedSections.has(m.id),
    ).map((m) => ({
      id: m.id,
      label: m.label,
      path: NAS_PATH_OF_MACRO[m.id] ?? "/NAS/",
    }));
  }, [activeMacroObj, allowedSections]);

  const visibleAttachments = useMemo(
    () => SAMPLE_ATTACHMENTS.filter((a) => a.roles.includes(role)),
    [role],
  );

  const tickAngles = Array.from({ length: 36 }, (_, i) => i * 10);
  const isDark = theme === "dark";
  const cardSurface =
    "rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]";

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={isDark ? DARK_THEME_VARS : undefined}
        className={cn(
          "flex h-screen flex-col overflow-hidden bg-[var(--jv-bg)] text-[var(--jv-ink)] transition-colors duration-200",
          isDark && "dark",
        )}
      >
        {/* TopBar */}
        <header className="z-30 flex h-[60px] shrink-0 items-center justify-between gap-2 border-b border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 md:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Apri la navigazione"
              className="flex items-center rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2 text-[var(--jv-text-dim)] transition-colors hover:text-[var(--jv-cobalt)] md:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden />
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="group flex h-9 w-[220px] items-center gap-2 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3.5 text-[12.5px] text-[var(--jv-text-faint)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-ink)] sm:w-[300px] lg:w-[360px]"
              aria-label="Apri la ricerca globale"
            >
              <Search className="h-3.5 w-3.5 shrink-0 group-hover:text-[var(--jv-cobalt)]" aria-hidden />
              <span className="truncate">Cerca documenti NAS, video, sezioni…</span>
              <kbd className="jv-num ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-[var(--jv-border)] bg-[var(--jv-panel-2)] px-1.5 py-0.5 text-[10px] text-[var(--jv-text-dim)] sm:flex">
                <Command className="h-2.5 w-2.5" aria-hidden />K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Seleziona ruolo"
              className="hidden items-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] p-0.5 md:flex"
            >
              {(["OWNER", "SEGRETERIA", "TUTOR"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setFocusedMacro(null);
                    setDraft(null);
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

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={isDark ? "Passa al tema chiaro" : "Passa al tema scuro"}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 text-[11.5px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[var(--jv-amber)]" aria-hidden />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {role === "OWNER" ? (
              <button
                type="button"
                onClick={() => setAssistantOpen((v) => !v)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium transition-colors",
                  assistantOpen
                    ? "border-[var(--jv-cobalt)] bg-[var(--jv-cobalt)] text-white"
                    : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]/50",
                )}
              >
                <Bot className="h-3.5 w-3.5" aria-hidden />
                <span className="hidden sm:inline">JARVIS</span>
              </button>
            ) : (
              <span className="hidden items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] text-[var(--jv-text-faint)] sm:inline-flex">
                <Bot className="h-3 w-3" aria-hidden />
                <span>Solo Owner</span>
              </span>
            )}
          </div>
        </header>

        <div className="jv-stripe" style={{ ["--u" as string]: "0.3px" }} aria-hidden />

        <div className="flex min-h-0 flex-1">
          <Sidebar
            active={activeSection === "home" ? (focusedMacro ?? "home") : activeSection}
            onSelect={navigate}
          />

          <main className="min-w-0 flex-1 overflow-y-auto" aria-label="Area operativa V4">
            <div className="mx-auto flex w-full max-w-[1380px] flex-col gap-4 px-4 py-4 md:px-6 md:py-5">
              {activeSection === "home" ? (
                <div className="flex flex-col gap-4">
                  {/* Intestazione compatta + stato Thinking Orb */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="jv-label">Mercoledì 3 dicembre 2026 · {role}</p>
                      <h1 className="mt-0.5 text-[20px] font-semibold tracking-tight text-[var(--jv-ink)]">
                        JARVIS Agentic OS
                      </h1>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1 text-[11.5px]">
                        <V4ThinkingOrb state={orbState} size={20} />
                        <span className="font-medium text-[var(--jv-ink)]">
                          {orbStateLabel(orbState)}
                        </span>
                      </div>
                      <div className="hidden items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1 text-[11.5px] text-[var(--jv-text-dim)] sm:flex">
                        <HardDrive className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
                        <span className="jv-num">
                          {VIDEO_PIPELINE.storageUsed}/{VIDEO_PIPELINE.storageTotal} TB
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Griglia 3 colonne */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Sinistra: Dispatcher GenUI con allegati rapidi e path editabile */}
                    <div className={cn(cardSurface, "flex flex-col justify-between gap-3 p-4 lg:col-span-4")}>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
                            <Sparkles className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                            Dispatcher GenUI · NAS &amp; Esterno
                          </span>
                        </div>

                        <form onSubmit={handlePromptSubmit} className="mt-3 flex items-center gap-1.5">
                          <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Ordina archiviazione o compilazione esterna…"
                            className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 text-[12px] text-[var(--jv-ink)] outline-none transition-colors placeholder:text-[var(--jv-text-faint)] focus:border-[var(--jv-cobalt)]"
                          />
                          <button
                            type="submit"
                            aria-label="Prepara azione"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-cobalt)] text-white transition-opacity hover:opacity-90"
                          >
                            <SendHorizontal className="h-4 w-4" aria-hidden />
                          </button>
                        </form>

                        {/* Allegati rapidi simulati */}
                        <div className="mt-3">
                          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[var(--jv-text-faint)]">
                            <Paperclip className="h-3 w-3" aria-hidden />
                            <span>File in ingresso da instradare:</span>
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {visibleAttachments.map((att) => (
                              <button
                                key={att.id}
                                type="button"
                                onClick={() => openDraft(att.draft)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors",
                                  draft?.id === att.draft.id
                                    ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] text-[var(--jv-ink)]"
                                    : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-ink)]",
                                )}
                              >
                                <FileText className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                                <span className="jv-num">{att.file}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* GenUI Action Card con path NAS editabile */}
                      {draft ? (
                        <div className="rounded-xl border border-[color-mix(in_oklab,var(--jv-amber)_45%,transparent)] bg-[color-mix(in_oklab,var(--jv-amber)_8%,transparent)] p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="jv-label !text-[var(--jv-amber-ink)]">
                              {draft.kind} · Conferma richiesta
                            </span>
                            <span className="jv-num rounded bg-[var(--jv-surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jv-ink)]">
                              {draft.perimeter}
                            </span>
                          </div>

                          <p className="mt-1.5 text-[12.5px] font-semibold text-[var(--jv-ink)]">
                            {draft.title}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--jv-text-dim)]">
                            {draft.extractedMeta}
                          </p>

                          <div className="mt-2.5 space-y-1.5">
                            <label className="block">
                              <span className="mb-1 flex items-center gap-1 text-[10.5px] font-medium text-[var(--jv-text-dim)]">
                                <FolderUp className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                                Destinazione NAS (modificabile):
                              </span>
                              <input
                                type="text"
                                value={editableNasPath}
                                onChange={(e) => setEditableNasPath(e.target.value)}
                                className="jv-num h-8 w-full rounded-lg border border-[var(--jv-border-strong)] bg-[var(--jv-surface)] px-2.5 text-[11px] text-[var(--jv-ink)] outline-none focus:border-[var(--jv-cobalt)]"
                              />
                            </label>
                            <p className="flex items-center gap-1 text-[11px] text-[var(--jv-text-dim)]">
                              <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden />
                              <span>{draft.output}</span>
                            </p>
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleExecuteDraft}
                              className="flex-1 rounded-lg bg-[var(--jv-cobalt)] px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
                            >
                              Conferma &amp; Esegui
                            </button>
                            <button
                              type="button"
                              onClick={() => setDraft(null)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]"
                            >
                              <Ban className="h-3.5 w-3.5" aria-hidden />
                              <span>Annulla</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-[var(--jv-border)] bg-[var(--jv-inset)]/60 p-3 text-[11.5px] text-[var(--jv-text-dim)]">
                          Seleziona un file in ingresso o scrivi un comando: il nucleo passa in stato{" "}
                          <strong className="text-[var(--jv-amber-ink)]">In attesa conferma</strong> finché non approvi il percorso NAS.
                        </div>
                      )}
                    </div>

                    {/* Centro: Orbita Ricorsiva + V4ThinkingOrb */}
                    <div className={cn(cardSurface, "flex flex-col justify-between gap-3 p-5 lg:col-span-4")}>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="jv-label">
                            {activeMacroObj ? "Ramo attivo al centro" : "Orbita Operativa · Livello 0"}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-[var(--jv-ink)]">
                            <button
                              type="button"
                              onClick={() => setFocusedMacro(null)}
                              className={cn(
                                "transition-colors",
                                activeMacroObj
                                  ? "text-[var(--jv-text-dim)] hover:text-[var(--jv-cobalt)]"
                                  : "text-[var(--jv-ink)]",
                              )}
                            >
                              JARVIS Core
                            </button>
                            {activeMacroObj && (
                              <>
                                <span className="text-[var(--jv-text-faint)]">/</span>
                                <span className="text-[var(--jv-cobalt)]">{activeMacroObj.label}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {activeMacroObj && (
                          <button
                            type="button"
                            onClick={() => setFocusedMacro(null)}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] font-medium text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)] hover:text-[var(--jv-cobalt)]"
                          >
                            <ArrowLeft className="h-3 w-3" aria-hidden />
                            <span>Core</span>
                          </button>
                        )}
                      </div>

                      <div className="relative mx-auto aspect-square w-full max-w-[360px] select-none">
                        <svg viewBox="0 0 360 360" className="h-full w-full" role="img" aria-label="Orbita JARVIS">
                          <defs>
                            <radialGradient id="v4OrbitGlow" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="var(--jv-cobalt)" stopOpacity={isDark ? 0.16 : 0.08} />
                              <stop offset="70%" stopColor="var(--jv-cobalt)" stopOpacity={0.03} />
                              <stop offset="100%" stopColor="var(--jv-cobalt)" stopOpacity={0} />
                            </radialGradient>
                          </defs>
                          <circle cx={180} cy={180} r={168} fill="url(#v4OrbitGlow)" />
                          <circle
                            cx={180}
                            cy={180}
                            r={132}
                            fill="none"
                            stroke="var(--jv-border-strong)"
                            strokeDasharray="4 4"
                            strokeWidth={1}
                          />
                          <circle cx={180} cy={180} r={160} fill="none" stroke="var(--jv-border)" strokeWidth={1} />
                          {tickAngles.map((deg) => {
                            const major = deg % 90 === 0;
                            const pA = polarSvg(180, 180, major ? 155 : 158, deg);
                            const pB = polarSvg(180, 180, 164, deg);
                            return (
                              <line
                                key={deg}
                                x1={pA.x}
                                y1={pA.y}
                                x2={pB.x}
                                y2={pB.y}
                                stroke={major ? "var(--jv-text-faint)" : "var(--jv-border)"}
                                strokeWidth={major ? 1.4 : 0.9}
                              />
                            );
                          })}
                          {orbitNodes.map((node) => {
                            const pEnd = polarSvg(180, 180, 132, node.angle);
                            return (
                              <line
                                key={node.id}
                                x1="180"
                                y1="180"
                                x2={pEnd.x}
                                y2={pEnd.y}
                                stroke={node.allowed ? "var(--jv-cobalt)" : "var(--jv-border)"}
                                strokeOpacity={node.allowed ? 0.35 : 0.25}
                                strokeWidth={1.2}
                              />
                            );
                          })}
                        </svg>

                        {/* Nucleo centrale con V4ThinkingOrb */}
                        <button
                          type="button"
                          onClick={() => {
                            if (activeMacroObj) setFocusedMacro(null);
                          }}
                          className={cn(
                            "absolute left-1/2 top-1/2 flex h-[126px] w-[126px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 bg-[var(--jv-surface)] px-2 text-center shadow-lg transition-all duration-200",
                            activeMacroObj
                              ? "cursor-pointer border-[var(--jv-cobalt)] hover:scale-[1.03]"
                              : "cursor-default border-[var(--jv-cobalt)]/70",
                          )}
                        >
                          <V4ThinkingOrb state={orbState} size={36} />
                          <span className="mt-1 line-clamp-1 text-[11.5px] font-semibold text-[var(--jv-ink)]">
                            {activeMacroObj ? activeMacroObj.label : "JARVIS Core"}
                          </span>
                          <span className="mt-0.5 text-[9.5px] text-[var(--jv-text-dim)]">
                            {activeMacroObj ? "← Torna al Core" : orbStateLabel(orbState)}
                          </span>
                        </button>

                        {/* Nodi sull'orbita */}
                        {orbitNodes.map((node) => {
                          const pos = polarPercent(node.angle, 37);
                          const Icon = node.isMacro
                            ? (MACRO_ICONS[node.id] ?? FolderOpen)
                            : FolderOpen;
                          return (
                            <button
                              key={node.id}
                              type="button"
                              disabled={!node.allowed}
                              onClick={() => {
                                if (!node.allowed) return;
                                if (node.isMacro && node.hasSubs) {
                                  setFocusedMacro(node.id);
                                } else {
                                  setActiveSection(node.id);
                                }
                              }}
                              style={{ left: pos.left, top: pos.top }}
                              className={cn(
                                "absolute flex w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-xl border px-2 py-1.5 text-center shadow-md backdrop-blur transition-all duration-200",
                                node.allowed
                                  ? "cursor-pointer border-[var(--jv-border-strong)] bg-[var(--jv-surface)]/95 hover:scale-105 hover:border-[var(--jv-cobalt)]"
                                  : "cursor-not-allowed border-[var(--jv-border)] bg-[var(--jv-inset)]/80 opacity-50",
                              )}
                            >
                              <div className="flex items-center gap-1">
                                {node.allowed ? (
                                  <Icon className="h-3 w-3 shrink-0 text-[var(--jv-cobalt)]" aria-hidden />
                                ) : (
                                  <Lock className="h-3 w-3 shrink-0 text-[var(--jv-text-faint)]" aria-hidden />
                                )}
                                <span className="truncate text-[11px] font-semibold text-[var(--jv-ink)]">
                                  {node.label}
                                </span>
                              </div>
                              <span className="mt-0.5 truncate text-[9.5px] text-[var(--jv-text-dim)]">
                                {node.allowed ? node.subLabel : "RBAC bloccato"}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {activeMacroObj ? (
                        <button
                          type="button"
                          onClick={() =>
                            openDraft({
                              id: `branch-${activeMacroObj.id}`,
                              kind: "Archiviazione NAS",
                              title: `Instrada documento nel ramo ${activeMacroObj.label}`,
                              extractedMeta: `Ramo selezionato: ${activeMacroObj.label}`,
                              nasPath: NAS_PATH_OF_MACRO[activeMacroObj.id] ?? "/NAS/",
                              perimeter: "GENIO_SRL",
                              output: `Archiviazione diretta in ${activeMacroObj.label}`,
                            })
                          }
                          className="w-full rounded-xl border border-[var(--jv-cobalt)]/40 bg-[color-mix(in_oklab,var(--jv-cobalt)_10%,transparent)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--jv-cobalt)] transition-colors hover:bg-[color-mix(in_oklab,var(--jv-cobalt)_16%,transparent)]"
                        >
                          Instrada file in {activeMacroObj.label}
                        </button>
                      ) : (
                        <p className="text-center text-[11px] text-[var(--jv-text-faint)]">
                          Clicca un ramo sull&apos;orbita per portarlo al centro e aprire le sottosezioni.
                        </p>
                      )}
                    </div>

                    {/* Destra: Micro-KPI Processi + Log espandibili + Destinazioni NAS */}
                    <div className="flex flex-col gap-4 lg:col-span-4">
                      <section className={cn(cardSurface, "p-4")} aria-label="Processi live">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
                            <Activity className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                            Processi Live
                          </span>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="jv-num rounded-full bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] px-2 py-0.5 font-semibold text-[var(--jv-cobalt)]">
                              <NumberFlow value={activeCount} /> attivi
                            </span>
                            <span className="jv-num rounded-full bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-500">
                              <NumberFlow value={completedCount} /> oggi
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 space-y-2">
                          {jobs.map((job) => {
                            const done = job.progress >= 100;
                            const isExpanded = expandedJobId === job.id;
                            return (
                              <div
                                key={job.id}
                                className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedJobId(isExpanded ? null : job.id)
                                  }
                                  className="flex w-full items-start justify-between gap-2 text-left"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-[12px] font-medium text-[var(--jv-ink)]">
                                      {job.title}
                                    </p>
                                    <p className="mt-0.5 truncate text-[10.5px] text-[var(--jv-text-faint)]">
                                      <code className="jv-num">{job.nasPath}</code>
                                    </p>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-1.5">
                                    {done ? (
                                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-500">
                                        <CheckCircle2 className="h-3 w-3" aria-hidden />
                                        Archiviato
                                      </span>
                                    ) : (
                                      <span className="jv-num text-[11px] font-semibold text-[var(--jv-cobalt)]">
                                        {job.progress}%
                                      </span>
                                    )}
                                    <ChevronDown
                                      className={cn(
                                        "h-3.5 w-3.5 text-[var(--jv-text-faint)] transition-transform",
                                        isExpanded && "rotate-180",
                                      )}
                                      aria-hidden
                                    />
                                  </div>
                                </button>

                                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--jv-surface)]">
                                  <div
                                    className={cn(
                                      "h-full rounded-full transition-all duration-500",
                                      done ? "bg-emerald-500" : "bg-[var(--jv-cobalt)]",
                                    )}
                                    style={{ width: `${job.progress}%` }}
                                  />
                                </div>

                                {isExpanded && (
                                  <ul className="mt-2 space-y-1 border-t border-[var(--jv-border)] pt-2 text-[10.5px] text-[var(--jv-text-dim)]">
                                    {job.steps.map((s, idx) => {
                                      const threshold = (idx + 1) * 25;
                                      const stepDone = job.progress >= threshold;
                                      return (
                                        <li
                                          key={s}
                                          className={cn(
                                            "flex items-center gap-1.5",
                                            stepDone && "text-emerald-500",
                                          )}
                                        >
                                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                          <span>{s}</span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>

                      {/* Destinazioni NAS */}
                      <section className={cn(cardSurface, "flex-1 p-4")} aria-label="Destinazioni NAS">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
                            <FolderTree className="h-4 w-4 text-[var(--jv-amber)]" aria-hidden />
                            Destinazioni NAS
                          </span>
                          <span className="text-[11px] text-[var(--jv-text-faint)]">
                            {focusedMacro ? "Sottocartelle ramo" : "Radici principali"}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1.5">
                          {nasFolders.map((folder) => (
                            <button
                              key={folder.id}
                              type="button"
                              onClick={() => navigate(folder.id)}
                              className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2 text-left transition-colors hover:border-[var(--jv-cobalt)]/50"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[12px] font-medium text-[var(--jv-ink)]">
                                  {folder.label}
                                </p>
                                <p className="truncate text-[10.5px] text-[var(--jv-text-faint)]">
                                  <code className="jv-num">{folder.path}</code>
                                </p>
                              </div>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0 text-[var(--jv-text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--jv-cobalt)]"
                                aria-hidden
                              />
                            </button>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jv-border)] pb-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveSection("home")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                        <span>Orbita</span>
                      </button>

                      <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-[12px] sm:flex">
                        <Home className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
                        {parentMacro && (
                          <>
                            <ChevronRight className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
                            <span className="text-[var(--jv-text-dim)]">{parentMacro.label}</span>
                          </>
                        )}
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
                        <span className="font-semibold text-[var(--jv-ink)]">
                          {activeMeta?.label ?? activeSection}
                        </span>
                      </nav>
                    </div>

                    {parentMacro && parentMacro.subs.length > 1 && isSectionAllowed && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {parentMacro.subs
                          .filter((s) => allowedSections.has(s.id))
                          .map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => navigate(sub.id)}
                              className={cn(
                                "rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
                                sub.id === activeSection
                                  ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] text-[var(--jv-cobalt)]"
                                  : "border-[var(--jv-border)] bg-[var(--jv-surface)] text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
                              )}
                            >
                              {sub.label}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>

                  {isSectionAllowed ? (
                    <div className="rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)]">
                      <SectionWindowBody key={activeSection} id={activeSection} onNavigate={navigate} />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-10 text-center">
                      <ShieldAlert className="h-10 w-10 text-[var(--jv-amber)]" aria-hidden />
                      <h2 className="mt-3 text-[18px] font-semibold text-[var(--jv-ink)]">
                        Accesso non autorizzato (RBAC · 403 simulato)
                      </h2>
                      <p className="mt-1.5 max-w-[52ch] text-[13px] text-[var(--jv-text-dim)]">
                        Il ruolo <strong>{role}</strong> non può accedere alla sezione{" "}
                        <strong>{activeMeta?.label ?? activeSection}</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveSection("home")}
                        className="mt-5 rounded-lg bg-[var(--jv-cobalt)] px-4 py-2 text-[12.5px] font-medium text-white"
                      >
                        Torna all&apos;Orbita
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>

          {role === "OWNER" && (
            <AssistantDrawer
              open={assistantOpen}
              onClose={() => setAssistantOpen(false)}
              listening={listening}
              onToggleListening={() => setListening((v) => !v)}
              isWide={isWide}
            />
          )}
        </div>

        <MobileSidebar
          open={mobileNavOpen}
          onOpenChange={setMobileNavOpen}
          active={activeSection}
          onSelect={navigate}
        />
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onNavigate={navigate} />
      </div>
    </MotionConfig>
  );
}
