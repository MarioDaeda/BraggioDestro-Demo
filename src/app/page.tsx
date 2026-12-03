"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, ShieldCheck } from "lucide-react";
import { TopBar } from "@/components/jarvis/topbar";
import { Sidebar, MobileSidebar } from "@/components/jarvis/sidebar";
import { CorePanel } from "@/components/jarvis/core-panel";
import { FinanceWidget } from "@/components/jarvis/finance-widget";
import { DeadlinesWidget } from "@/components/jarvis/deadlines-widget";
import { OperationsWidget } from "@/components/jarvis/operations-widget";
import { VideoWidget } from "@/components/jarvis/video-widget";
import { AssistantDrawer } from "@/components/jarvis/assistant-drawer";
import { CommandPalette } from "@/components/jarvis/command-palette";
import { StaggerGroup, StaggerItem } from "@/components/jarvis/motion-primitives";
import { INFRA, type EntityId } from "@/lib/jarvis/data";
import { fmtDate, fmtWeekday, greeting } from "@/lib/jarvis/format";

/*
  ── JARVIS · Home "Cabina di controllo" (mockup interattivo) ────────────
  Architettura ibrida ancorata (ricerca di usabilità):
  - barra laterale sinistra fissa, 7 macro-voci in 3 blocchi semantici;
  - area centrale a 4 blocchi prioritari (budget attentivo ~4 chunk);
  - cassetto destro richiudibile per l'assistente (contratto di esecuzione);
  - command palette Ctrl+K per la ricerca unificata;
  - barra di fondo con lo stato dell'infrastruttura (hardware cliente).
  Scenario dati: mercoledì 03/12/2026, vista OWNER, dati fittizi SRS.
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

function StatusBar() {
  return (
    <footer className="z-30 flex h-8 shrink-0 items-center gap-4 overflow-x-auto border-t border-[var(--jv-border)] bg-[color-mix(in_oklab,var(--jv-bg)_88%,var(--jv-steel)_12%)] px-4">
      {INFRA.map((s) => (
        <span key={s.label} className="jv-label flex shrink-0 items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: s.ok ? "#B0CEE2" : "#E95D2C" }}
            aria-hidden
          />
          {s.label}: <span className="text-[var(--jv-text-dim)]">{s.value}</span>
        </span>
      ))}
      <span className="jv-label ml-auto shrink-0 opacity-70">
        Mockup v1.0 · dati fittizi · interfaccia italiana · orario Roma
      </span>
    </footer>
  );
}

export default function JarvisHome() {
  const [entity, setEntity] = useState<EntityId>("TUTTI");
  const [activeNav, setActiveNav] = useState("home");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const isWide = useIsWide();

  useEffect(() => {
    const raf = requestAnimationFrame(() => setToday(new Date()));
    return () => cancelAnimationFrame(raf);
  }, []);

  /* Su desktop 2xl l'assistente resta aperto per default (cassetto persistente). */
  const assistantAutoRef = useRef(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (isWide && !assistantAutoRef.current) {
        setAssistantOpen(true);
        assistantAutoRef.current = true;
      }
      if (!isWide && assistantAutoRef.current) {
        setAssistantOpen(false);
        assistantAutoRef.current = false;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [isWide]);

  /* Scorciatoia globale Ctrl+K / Cmd+K */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1A2730] text-[#B0CEE2]">
      <TopBar
        entity={entity}
        onEntityChange={setEntity}
        onOpenPalette={() => setPaletteOpen(true)}
        onToggleAssistant={() => setAssistantOpen((v) => !v)}
        assistantOpen={assistantOpen}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar active={activeNav} onSelect={setActiveNav} />

        {/* Area centrale a widget */}
        <main className="relative min-w-0 flex-1 overflow-y-auto" tabIndex={-1}>
          <StaggerGroup className="mx-auto grid max-w-[1480px] grid-cols-12 gap-4 p-4 md:p-6">
            {/* Intestazione di contesto */}
            <StaggerItem className="col-span-12">
              <div className="flex flex-wrap items-end justify-between gap-3 pb-1">
                <div>
                  <h1 className="font-display text-[clamp(1.3rem,2.6vw,1.8rem)] font-bold leading-tight text-[#B0CEE2]">
                    {today ? greeting(today) : "Buongiorno"}, Mario
                  </h1>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[var(--jv-text-dim)]">
                    <span className="capitalize">
                      {today ? `${fmtWeekday(today)} ${fmtDate(today)}` : "—"}
                    </span>
                    <span className="jv-label flex items-center gap-1 !text-[var(--jv-text-dim)]">
                      <ShieldCheck className="h-3 w-3 text-[#E95D2C]" aria-hidden />
                      Vista Titolare · 4 perimetri · 6 avvisi attivi
                    </span>
                  </p>
                </div>
                {/* Accesso navigazione mobile */}
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Apri la navigazione"
                  className="flex items-center gap-2 rounded-lg border border-[var(--jv-border-strong)] px-3 py-2 text-[12.5px] text-[var(--jv-text-dim)] outline-none hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70 md:hidden"
                >
                  <Menu className="h-4 w-4" aria-hidden /> Menu
                </button>
              </div>
            </StaggerItem>

            {/* Riga 1: nucleo + finanza (i due blocchi decisionali principali) */}
            <StaggerItem className="col-span-12 lg:col-span-5">
              <CorePanel
                listening={listening}
                onToggleListening={() => {
                  setListening((v) => !v);
                  if (!assistantOpen && isWide) setAssistantOpen(true);
                }}
                onOpenPalette={() => setPaletteOpen(true)}
                entity={entity}
              />
            </StaggerItem>

            <StaggerItem className="col-span-12 lg:col-span-7">
              <FinanceWidget entity={entity} />
            </StaggerItem>

            {/* Riga 2: scadenze + operatività */}
            <StaggerItem className="col-span-12 lg:col-span-7">
              <DeadlinesWidget />
            </StaggerItem>

            <StaggerItem className="col-span-12 lg:col-span-5">
              <OperationsWidget />
            </StaggerItem>

            {/* Riga 3: pipeline video (blocco secondario, a tutta larghezza) */}
            <StaggerItem className="col-span-12">
              <VideoWidget />
            </StaggerItem>
          </StaggerGroup>
        </main>

        {/* Cassetto assistente: persistente su 2xl, overlay sotto 2xl */}
        <AssistantDrawer
          open={assistantOpen}
          onClose={() => setAssistantOpen(false)}
          listening={listening}
          onToggleListening={() => setListening((v) => !v)}
          isWide={isWide}
        />
      </div>

      <StatusBar />

      <MobileSidebar
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        active={activeNav}
        onSelect={setActiveNav}
      />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
