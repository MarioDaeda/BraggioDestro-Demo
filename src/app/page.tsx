"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TopBar } from "@/components/jarvis/topbar";
import { Sidebar, MobileSidebar } from "@/components/jarvis/sidebar";
import { OrbitalNav } from "@/components/jarvis/orbital-nav";
import { SectionHeader, SectionContent } from "@/components/jarvis/section-panels";
import { SectionToolbar } from "@/components/jarvis/section-toolbar";
import { AssistantDrawer } from "@/components/jarvis/assistant-drawer";
import { CommandPalette } from "@/components/jarvis/command-palette";
import { ALL_TAG_IDS, NAV_PARENT_OF, NAV_TREE, type TagId } from "@/lib/jarvis/data";

/*
  ── JARVIS · Home "Nucleo orbitale" (mockup interattivo, ALPHA) ─────────
  L'ellisse 16:9 È la navigazione e resta SEMPRE l'interfaccia piena:
  anello esterno = 4 macro aree (sempre visibili e cliccabili), anello
  interno = sottocategorie dell'area in evidenza, nucleo = posizione
  attuale. Modello di navigazione:
  · click su un'area → le sue sottocategorie compaiono al centro;
  · click su un'altra area → si apre quella;
  · RICLICK sull'area attiva → si torna alle sole 4 macro aree (nucleo);
  · click su una sottocategoria → si apre la scheda HUD di contenuto,
    con l'ellisse attenuata ma visibile dietro.
  I 4 perimetri (LBC, Genio, P.IVA, Privato) sono TAG: visione d'insieme
  di default, filtro opzionale nella toolbar della scheda HUD.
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
    <footer className="z-30 flex h-8 shrink-0 items-center justify-center gap-2 border-t border-[var(--jv-border)] bg-[color-mix(in_oklab,var(--jv-bg)_88%,var(--jv-steel)_12%)] px-4">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B0CEE2]" aria-hidden />
      <span className="jv-label">Sistema operativo</span>
    </footer>
  );
}

export default function JarvisHome() {
  const [activeNav, setActiveNav] = useState("home");
  /* Tag perimetri: la vista di default è la visione d'insieme (tutti attivi). */
  const [activeTags, setActiveTags] = useState<TagId[]>(ALL_TAG_IDS);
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

  /* Navigazione: le macro aree SONO un toggle — ricliccare l'area attiva
     riporta alle 4 macro aree, cliccarne un'altra apre le sue
     sottocategorie. Il pannello di contenuto si apre SOLO su una
     sottocategoria (o su una macro senza sottocategorie, come Ufficio):
     a livello di macro l'ellisse resta pienamente navigabile, quindi i
     4 anelli macro sono sempre raggiungibili. */
  const MACRO_IDS = new Set(NAV_TREE.map((s) => s.id));
  const navigate = (id: string) =>
    setActiveNav((prev) => (prev === id && MACRO_IDS.has(id) ? "home" : id));

  const activeIsSub = activeNav !== "home" && NAV_PARENT_OF[activeNav] !== activeNav;
  const activeSection = NAV_TREE.find((s) => s.id === activeNav);
  const showPanel =
    activeNav !== "home" &&
    (activeIsSub || (activeSection ? activeSection.subs.length === 0 : false));

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1A2730] text-[#B0CEE2]">
      <TopBar
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenMenu={() => setMobileNavOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar active={activeNav} onSelect={navigate} />

        {/* Scena orbitale: schermata unica, esplorazione tridimensionale */}
        <main className="relative min-w-0 flex-1 overflow-hidden" aria-label="Area principale">
          <OrbitalNav
            active={activeNav}
            onNavigate={navigate}
            listening={listening}
            onToggleListening={() => {
              setListening((v) => !v);
              if (!assistantOpen && isWide) setAssistantOpen(true);
            }}
            today={today}
          />

          {/* Scheda HUD della sottocategoria attiva: pannello centrale con
              wrapper pointer-events-none — l'ellisse resta visibile e i chip
              laterali delle macro aree (Progetti/Soldi, e anche Riunioni/
              Ufficio se la scheda è corta) RESTANO CLICCABILI a scheda
              aperta. Vie di ritorno sempre disponibili: chip degli anelli,
              Esc, pulsante "Torna al nucleo", barra "Aree". */}
          <AnimatePresence>
            {showPanel && (
              <motion.div
                key={activeNav}
                className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-center p-3 md:p-6"
                initial={{ opacity: 0, scale: 0.96, y: 22, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.97, y: 14, filter: "blur(6px)" }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="pointer-events-auto mx-auto flex max-h-[calc(100%-7rem)] w-full max-w-[880px] flex-col gap-3 overflow-hidden rounded-2xl border border-[var(--jv-border)] bg-[color-mix(in_oklab,#1A2730_86%,transparent)] p-3 shadow-[0_24px_80px_rgba(10,16,22,0.5)] backdrop-blur-md md:p-4">
                  <SectionHeader id={activeNav} onClose={() => setActiveNav("home")} />
                  {/* Macro aree sempre raggiungibili + filtro tag perimetri */}
                  <SectionToolbar
                    active={activeNav}
                    onNavigate={navigate}
                    tags={activeTags}
                    onTagsChange={setActiveTags}
                  />
                  <div className="min-h-0 flex-1 overflow-y-auto pb-1 pr-0.5">
                    <div className="grid grid-cols-12 gap-4">
                      <SectionContent id={activeNav} tags={activeTags} onNavigate={navigate} />
                    </div>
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
