"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
import { ArrowRight, Bot, ChevronRight, Home } from "lucide-react";
import { TopBar } from "@/components/jarvis/topbar";
import { Sidebar, MobileSidebar } from "@/components/jarvis/sidebar";
import { SectionWindowBody } from "@/components/jarvis/section-window";
import { SECTION_META } from "@/components/jarvis/section-panels";
import { AssistantDrawer } from "@/components/jarvis/assistant-drawer";
import { CommandPalette } from "@/components/jarvis/command-palette";
import { ENTITIES, NAV_PARENT_OF, NAV_TREE } from "@/lib/jarvis/data";
import { fmtEUR } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

/*
  ── V2 · Cockpit Lineare (variante comparativa di laboratorio) ──────────
  Stessi dati mock (data.ts), stessi pannelli (SectionWindowBody), stessa
  palette Shelby White & Cobalt e stesso AssistantDrawer della V1.
  Cambia il modello di navigazione: al posto dell'ellisse orbitale +
  finestre libere sovrapposte, usa una Cabina di Sintesi iniziale e una
  vista a tutta pagina con breadcrumb e tab orizzontali tra sottocategorie.
*/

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

const QUICK_DESTINATIONS = [
  { id: "liquidita", label: "Liquidità consolidata" },
  { id: "fisco", label: "Scadenze F24" },
  { id: "archivio-video", label: "Archivio video & trascrizioni" },
  { id: "ufficio", label: "Ufficio e collaboratori" },
];

export default function V2CockpitLinearePage() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const isWide = useIsWide();

  useEffect(() => {
    setAssistantOpen(isWide);
  }, [isWide]);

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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeSection]);

  const navigate = useCallback((id: string) => {
    if (id === "home") {
      setActiveSection("home");
      return;
    }
    const macro = NAV_TREE.find((s) => s.id === id);
    if (macro) {
      if (macro.subs.length > 0) {
        setActiveSection(macro.subs[0].id);
      } else {
        setActiveSection(macro.id);
      }
      return;
    }
    if (NAV_PARENT_OF[id]) {
      setActiveSection(id);
    }
  }, []);

  const parentMacro = useMemo(() => {
    if (activeSection === "home") return null;
    const parentId = NAV_PARENT_OF[activeSection] ?? activeSection;
    return NAV_TREE.find((s) => s.id === parentId) ?? null;
  }, [activeSection]);

  const activeMeta = activeSection !== "home" ? SECTION_META[activeSection] : null;
  const perimeters = useMemo(() => ENTITIES.filter((e) => e.id !== "TUTTI"), []);
  const totalBalance = ENTITIES.find((e) => e.id === "TUTTI")?.balance ?? 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen flex-col overflow-hidden bg-[var(--jv-bg)] text-[var(--jv-ink)]">
        <TopBar
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMenu={() => setMobileNavOpen(true)}
        />
        <div className="jv-stripe" style={{ ["--u" as string]: "0.3px" }} aria-hidden />

        <div className="flex min-h-0 flex-1">
          <Sidebar active={activeSection} onSelect={navigate} />

          <main className="min-w-0 flex-1 overflow-y-auto" aria-label="Area principale lineare">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 md:px-6">
              {/* Barra superiore contestuale: breadcrumb + pulsante assistente sotto 2xl */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jv-border)] pb-3">
                <nav aria-label="Percorso sezione" className="flex items-center gap-1.5 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => setActiveSection("home")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors",
                      activeSection === "home"
                        ? "bg-[color-mix(in_oklab,var(--jv-cobalt)_10%,transparent)] font-semibold text-[var(--jv-cobalt)]"
                        : "text-[var(--jv-text-dim)] hover:bg-[var(--jv-inset)] hover:text-[var(--jv-ink)]",
                    )}
                  >
                    <Home className="h-3.5 w-3.5" aria-hidden />
                    <span>Cabina di sintesi</span>
                  </button>

                  {parentMacro && activeSection !== "home" && (
                    <>
                      <ChevronRight className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
                      <span className="text-[var(--jv-text-dim)]">{parentMacro.label}</span>
                      {parentMacro.subs.length > 0 && (
                        <>
                          <ChevronRight className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
                          <span className="font-semibold text-[var(--jv-ink)]">
                            {activeMeta?.label ?? activeSection}
                          </span>
                        </>
                      )}
                    </>
                  )}
                </nav>

                {!isWide && (
                  <button
                    type="button"
                    onClick={() => setAssistantOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
                  >
                    <Bot className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
                    <span>{assistantOpen ? "Chiudi JARVIS" : "Apri JARVIS"}</span>
                  </button>
                )}
              </div>

              {activeSection === "home" ? (
                <div className="flex flex-col gap-5">
                  {/* Intestazione + sintesi perimetri */}
                  <section className="rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-5">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="jv-label">V2 · Cockpit Lineare · Mercoledì 03/12/2026</p>
                        <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[var(--jv-ink)]">
                          Cabina di controllo unificata
                        </h1>
                        <p className="mt-1 max-w-[60ch] text-[13px] text-[var(--jv-text-dim)]">
                          Navigazione lineare a focus singolo: scegli una macro-area o una vista rapida senza finestre sovrapposte.
                        </p>
                      </div>

                      <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-4 py-2.5 text-right">
                        <p className="jv-label">Cassa aggregata (4 perimetri)</p>
                        <p className="jv-num mt-0.5 text-[20px] font-semibold text-[var(--jv-cobalt)]">
                          {fmtEUR(totalBalance)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {perimeters.map((ent) => (
                        <button
                          key={ent.id}
                          type="button"
                          onClick={() => navigate("liquidita")}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--jv-border)] bg-[var(--jv-panel-2)] px-3 py-2.5 text-left transition-colors hover:border-[var(--jv-cobalt)]/45"
                        >
                          <div className="min-w-0">
                            <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--jv-ink)]">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: ent.color }}
                                aria-hidden
                              />
                              <span className="truncate">{ent.short}</span>
                            </span>
                            <p className="jv-num mt-0.5 text-[13.5px] font-semibold text-[var(--jv-ink)]">
                              {fmtEUR(ent.balance)}
                            </p>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--jv-text-faint)]" aria-hidden />
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Accessi rapidi demo */}
                  <section className="flex flex-wrap items-center gap-2">
                    <span className="jv-label mr-1">Accessi rapidi:</span>
                    {QUICK_DESTINATIONS.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => navigate(q.id)}
                        className="rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
                      >
                        {q.label}
                      </button>
                    ))}
                  </section>

                  {/* Griglia 4 macro-aree */}
                  <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {NAV_TREE.map((macro) => {
                      const meta = SECTION_META[macro.id];
                      const Icon = meta?.icon;
                      return (
                        <div
                          key={macro.id}
                          className="flex flex-col justify-between rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                {Icon && (
                                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-cobalt)]">
                                    <Icon className="h-4 w-4" aria-hidden />
                                  </span>
                                )}
                                <div>
                                  <h2 className="text-[15px] font-semibold text-[var(--jv-ink)]">
                                    {macro.label}
                                  </h2>
                                  {meta && (
                                    <p className="text-[12px] text-[var(--jv-text-dim)]">{meta.desc}</p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {macro.subs.length > 0 ? (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {macro.subs.map((sub) => (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    onClick={() => navigate(sub.id)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
                                  >
                                    <span>{sub.label}</span>
                                    {sub.badge && (
                                      <span className="jv-num rounded bg-[var(--jv-surface)] px-1.5 py-0.5 text-[10px] text-[var(--jv-text-dim)]">
                                        {sub.badge}
                                      </span>
                                    )}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <div className="mt-3">
                                <button
                                  type="button"
                                  onClick={() => navigate(macro.id)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
                                >
                                  <span>Apri sezione</span>
                                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </section>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {/* Header sezione + tab tra sottocategorie sorelle */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-[20px] font-semibold tracking-tight text-[var(--jv-ink)]">
                      {activeMeta?.label ?? activeSection}
                    </h1>

                    {parentMacro && parentMacro.subs.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {parentMacro.subs.map((sub) => {
                          const current = sub.id === activeSection;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => navigate(sub.id)}
                              className={cn(
                                "rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
                                current
                                  ? "border-[var(--jv-cobalt)]/45 bg-[color-mix(in_oklab,var(--jv-cobalt)_10%,transparent)] text-[var(--jv-cobalt)]"
                                  : "border-[var(--jv-border)] bg-[var(--jv-surface)] text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
                              )}
                            >
                              {sub.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)]">
                    <SectionWindowBody key={activeSection} id={activeSection} onNavigate={navigate} />
                  </div>
                </div>
              )}
            </div>
          </main>

          <AssistantDrawer
            open={assistantOpen}
            onClose={() => setAssistantOpen(false)}
            listening={listening}
            onToggleListening={() => setListening((v) => !v)}
            isWide={isWide}
          />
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
