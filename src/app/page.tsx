"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TopBar } from "@/components/jarvis/topbar";
import { Sidebar, MobileSidebar } from "@/components/jarvis/sidebar";
import { OrbitalNav } from "@/components/jarvis/orbital-nav";
import { SectionHeader, SectionContent, SECTION_META } from "@/components/jarvis/section-panels";
import { AssistantDrawer } from "@/components/jarvis/assistant-drawer";
import { CommandPalette } from "@/components/jarvis/command-palette";
import { INFRA, type EntityId } from "@/lib/jarvis/data";

/*
  ── JARVIS · Home "Nucleo orbitale" (mockup interattivo) ────────────────
  Schermata unica esplorabile in modo tridimensionale e circolare:
  i cerchi concentrici dell'art direction SONO la navigazione (settori
  cliccabili sull'anello ruggine = blocco operativo, sull'anello arancio =
  coordinate di controllo, nucleo ghiaccio = posizione attuale).
  La barra laterale resta come elenco testuale di supporto, sincronizzata
  coi settori; i contenuti di ogni sezione galleggiano come schede HUD
  sopra la scena attenuata (tuffo nel settore scelto).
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
        Mockup v1.1 · navigazione orbitale · dati fittizi · orario Roma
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

  /* Scorciatoie globali: Ctrl+K palette · Esc ritorno al nucleo */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "Escape" && activeNav !== "home") {
        setActiveNav("home");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeNav]);

  const navigate = (id: string) => setActiveNav(id);
  const contextTitle =
    activeNav === "home"
      ? "Nucleo · Navigazione orbitale"
      : `Nucleo ▸ ${SECTION_META[activeNav]?.label ?? activeNav}`;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1A2730] text-[#B0CEE2]">
      <TopBar
        entity={entity}
        onEntityChange={setEntity}
        onOpenPalette={() => setPaletteOpen(true)}
        onToggleAssistant={() => setAssistantOpen((v) => !v)}
        assistantOpen={assistantOpen}
        contextTitle={contextTitle}
        onOpenMenu={() => setMobileNavOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar active={activeNav} onSelect={navigate} />

        {/* Scena orbitale: schermata unica, esplorazione tridimensionale */}
        <main className="relative min-w-0 flex-1 overflow-hidden" aria-label="Area principale">
          <OrbitalNav
            active={activeNav}
            onNavigate={navigate}
            entity={entity}
            listening={listening}
            onToggleListening={() => {
              setListening((v) => !v);
              if (!assistantOpen && isWide) setAssistantOpen(true);
            }}
            today={today}
          />

          {/* Scheda HUD della sezione attiva, sopra la scena attenuata */}
          <AnimatePresence>
            {activeNav !== "home" && (
              <motion.div
                key={activeNav}
                className="absolute inset-0 z-20 flex flex-col gap-3 overflow-hidden p-3 md:p-5"
                initial={{ opacity: 0, scale: 0.96, y: 22, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.97, y: 14, filter: "blur(6px)" }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <SectionHeader id={activeNav} onClose={() => setActiveNav("home")} />
                <div className="min-h-0 flex-1 overflow-y-auto pb-1 pr-0.5">
                  <div className="mx-auto grid max-w-[1240px] grid-cols-12 gap-4">
                    <SectionContent id={activeNav} entity={entity} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
        onSelect={navigate}
      />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onNavigate={navigate} />
    </div>
  );
}
