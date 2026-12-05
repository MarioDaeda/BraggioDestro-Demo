"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  Command,
  FolderTree,
  HardDrive,
  Home,
  Menu,
  Moon,
  Search,
  ShieldAlert,
  Sun,
} from "lucide-react";
import { Sidebar, MobileSidebar } from "@/components/jarvis/sidebar";
import { SectionWindowBody } from "@/components/jarvis/section-window";
import { SECTION_META } from "@/components/jarvis/section-panels";
import { AssistantDrawer } from "@/components/jarvis/assistant-drawer";
import { CommandPalette } from "@/components/jarvis/command-palette";
import {
  NAS_PATH_OF_MACRO,
  NAS_PATH_OF_SECTION,
  V3OrbitalCore,
  type DemoRole,
} from "@/components/prove/v3-orbital-core";
import {
  V3AgentDispatcher,
  type AgentProcessItem,
} from "@/components/prove/v3-agent-dispatcher";
import {
  NAV_PARENT_OF,
  NAV_TREE,
  VIDEO_PIPELINE,
} from "@/lib/jarvis/data";
import { cn } from "@/lib/utils";

/*
  ── V3 · Nucleo Orbitale Agentico (Post-14) ─────────────────────────────
  · Cuore operativo = Orbita ricorsiva: cliccare un ramo lo porta al centro
    come nuovo nucleo aprendo le sue sottosezioni sull'anello esterno
  · Azione agentica verso l'esterno & archiviazione NAS (V3AgentDispatcher)
  · Visione pulita e live dei processi in corso + destinazioni NAS
  · Dark Executive di default + toggle 1-click Light + Switch Ruolo RBAC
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

const INITIAL_PROCESSES: AgentProcessItem[] = VIDEO_PIPELINE.jobs.slice(0, 3).map((j) => ({
  id: j.id,
  title: j.title,
  stage: j.stage === "trascrizione" ? "trascrizione" : "archiviazione",
  progress: j.progress,
  nasPath: "/NAS/Archivio_Video_Zoom/2026-12/",
  perimeter: "GENIO_SRL",
}));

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

export default function V3OrbitalAgenticPage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [role, setRole] = useState<DemoRole>("OWNER");
  const [focusedMacro, setFocusedMacro] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [jobs, setJobs] = useState<AgentProcessItem[]>(INITIAL_PROCESSES);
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

  /* Avanzamento simulato per i nuovi job lanciati dal Dispatcher */
  useEffect(() => {
    const hasRunning = jobs.some((j) => j.id.startsWith("AG-") && j.progress < 100);
    if (!hasRunning) return;
    const timer = window.setInterval(() => {
      setJobs((prev) =>
        prev.map((j) => {
          if (!j.id.startsWith("AG-") || j.progress >= 100) return j;
          const nextProg = Math.min(100, j.progress + 38);
          return {
            ...j,
            progress: nextProg,
            stage: nextProg >= 100 ? "completato" : j.stage,
          };
        }),
      );
    }, 1200);
    return () => window.clearInterval(timer);
  }, [jobs]);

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
        if (activeSection !== "home") {
          setActiveSection("home");
        } else if (focusedMacro) {
          setFocusedMacro(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeSection, focusedMacro]);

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

  const handleDispatchJob = useCallback((newJob: AgentProcessItem) => {
    setJobs((prev) => [newJob, ...prev].slice(0, 5));
  }, []);

  const allowedSections = ROLE_ALLOWED_SECTIONS[role];
  const isSectionAllowed = allowedSections.has(activeSection);
  const parentMacro = useMemo(() => {
    if (activeSection === "home") return null;
    const parentId = NAV_PARENT_OF[activeSection] ?? activeSection;
    return NAV_TREE.find((s) => s.id === parentId) ?? null;
  }, [activeSection]);
  const activeMeta = activeSection !== "home" ? SECTION_META[activeSection] : null;

  /* Destinazioni NAS reattive al ramo al centro dell'orbita */
  const nasFolders = useMemo(() => {
    if (focusedMacro) {
      const macro = NAV_TREE.find((m) => m.id === focusedMacro);
      if (macro && macro.subs.length > 0) {
        return macro.subs
          .filter((s) => allowedSections.has(s.id))
          .map((s) => ({
            id: s.id,
            label: s.label,
            path: NAS_PATH_OF_SECTION[s.id] ?? "/NAS/",
          }));
      }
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
  }, [focusedMacro, allowedSections]);

  const activeJobsCount = useMemo(
    () => jobs.filter((j) => j.progress < 100).length,
    [jobs],
  );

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
              <span
                title="L'Assistente JARVIS è riservato all'Owner (RF-5.6.1)"
                className="hidden items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] text-[var(--jv-text-faint)] sm:inline-flex"
              >
                <Bot className="h-3 w-3" aria-hidden />
                <span>Solo Owner</span>
              </span>
            )}
          </div>
        </header>

        <div className="jv-stripe" style={{ ["--u" as string]: "0.3px" }} aria-hidden />

        <div className="flex min-h-0 flex-1">
          <Sidebar active={activeSection === "home" ? (focusedMacro ?? "home") : activeSection} onSelect={navigate} />

          <main className="min-w-0 flex-1 overflow-y-auto" aria-label="Cabina agentica V3">
            <div className="mx-auto flex w-full max-w-[1380px] flex-col gap-4 px-4 py-4 md:px-6 md:py-5">
              {/* Switch ruolo mobile */}
              <div className="flex items-center justify-between gap-2 md:hidden">
                <span className="jv-label">Ruolo:</span>
                <div className="flex items-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] p-0.5">
                  {(["OWNER", "SEGRETERIA", "TUTOR"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRole(r);
                        setFocusedMacro(null);
                      }}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        role === r
                          ? "bg-[var(--jv-cobalt)] text-white"
                          : "text-[var(--jv-text-dim)]",
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {activeSection === "home" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="jv-label">
                        Mercoledì 3 dicembre 2026 · Modalità Agentica NAS &amp; Esterno
                      </p>
                      <h1 className="mt-0.5 text-[20px] font-semibold tracking-tight text-[var(--jv-ink)]">
                        {role === "OWNER"
                          ? "Cabina di Comando Agentica"
                          : role === "SEGRETERIA"
                            ? "Postazione Segreteria · Archiviazione & F24"
                            : "Area Tutor · Catalogo & Processi"}
                      </h1>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1 text-[11.5px] text-[var(--jv-text-dim)]">
                      <HardDrive className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
                      <span className="jv-num">
                        NAS {VIDEO_PIPELINE.storageUsed} / {VIDEO_PIPELINE.storageTotal} TB
                      </span>
                    </div>
                  </div>

                  {/* Griglia Bento a 3 colonne: Dispatcher | Orbita Ricorsiva | Processi & NAS */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Colonna Sinistra: Dispatcher Agentico */}
                    <div className="lg:col-span-4">
                      <V3AgentDispatcher role={role} onDispatchJob={handleDispatchJob} />
                    </div>

                    {/* Colonna Centrale: Cuore Orbitale Ricorsivo */}
                    <div className="lg:col-span-4">
                      <V3OrbitalCore
                        focusedMacro={focusedMacro}
                        onFocusMacro={setFocusedMacro}
                        onOpenSection={(id) => setActiveSection(id)}
                        activeJobsCount={activeJobsCount}
                        role={role}
                        allowedSections={allowedSections}
                        isDark={isDark}
                      />
                    </div>

                    {/* Colonna Destra: Processi in corso + Destinazioni NAS */}
                    <div className="flex flex-col gap-4 lg:col-span-4">
                      {/* Card Processi in corso */}
                      <section className={cn(cardSurface, "p-4")} aria-label="Processi in corso">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
                            <Activity className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                            Processi in corso
                          </span>
                          <span className="jv-num rounded-full bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--jv-cobalt)]">
                            {activeJobsCount} attivi
                          </span>
                        </div>

                        <div className="mt-3 space-y-2.5">
                          {jobs.map((job) => {
                            const done = job.progress >= 100;
                            return (
                              <div
                                key={job.id}
                                className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="truncate text-[12px] font-medium text-[var(--jv-ink)]">
                                    {job.title}
                                  </p>
                                  {done ? (
                                    <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-emerald-500">
                                      <CheckCircle2 className="h-3 w-3" aria-hidden />
                                      Archiviato
                                    </span>
                                  ) : (
                                    <span className="jv-num shrink-0 text-[11px] font-semibold text-[var(--jv-cobalt)]">
                                      {job.progress}%
                                    </span>
                                  )}
                                </div>

                                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--jv-surface)]">
                                  <div
                                    className={cn(
                                      "h-full rounded-full transition-all duration-500",
                                      done ? "bg-emerald-500" : "bg-[var(--jv-cobalt)]",
                                    )}
                                    style={{ width: `${job.progress}%` }}
                                  />
                                </div>

                                <p className="mt-1 truncate text-[10.5px] text-[var(--jv-text-faint)]">
                                  <code className="jv-num">{job.nasPath}</code>
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </section>

                      {/* Card Destinazioni NAS (reattiva al ramo nell'orbita) */}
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
                        <strong>{activeMeta?.label ?? activeSection}</strong>. Nella piattaforma reale
                        questi dati non escono mai dall&apos;API FastAPI (RNF-4).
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
