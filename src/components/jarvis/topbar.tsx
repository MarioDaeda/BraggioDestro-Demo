"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Activity, Command, Menu, Search, Sparkles } from "lucide-react";
import { ENTITIES, type EntityId } from "@/lib/jarvis/data";
import { fmtDate, fmtWeekday, fmtTime } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

export interface TopBarProps {
  entity: EntityId;
  onEntityChange: (e: EntityId) => void;
  onOpenPalette: () => void;
  onToggleAssistant: () => void;
  assistantOpen: boolean;
  /** Titolo di contesto della vista corrente (nucleo o sezione attiva). */
  contextTitle?: string;
  /** Apre la navigazione a schede su mobile. */
  onOpenMenu?: () => void;
}
function useRomeClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setNow(new Date()));
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(t);
    };
  }, []);
  return now;
}

export function TopBar({ entity, onEntityChange, onOpenPalette, onToggleAssistant, assistantOpen, contextTitle, onOpenMenu }: TopBarProps) {
  const now = useRomeClock();

  return (
    <header className="z-30 flex h-[60px] shrink-0 items-center gap-3 border-b border-[var(--jv-border)] bg-[color-mix(in_oklab,var(--jv-bg)_92%,var(--jv-steel)_8%)] px-4 md:px-5">
      {/* Contesto pagina */}
      <div className="hidden min-w-0 flex-col leading-tight lg:flex">
        <p className="font-display text-[13.5px] font-semibold tracking-wide text-[#B0CEE2]">
          {contextTitle ?? "Nucleo · Navigazione orbitale"}
        </p>
        <p className="jv-label mt-0.5">
          {now ? `${fmtWeekday(now)} ${fmtDate(now)}` : "—"}
        </p>
      </div>

      {/* Switcher Entità (ogni dato appartiene a una sola Entità — SRS 2.1) */}
      <nav aria-label="Perimetro attivo" className="flex min-w-0 flex-1 items-center overflow-x-auto">
        <div className="flex items-center gap-1 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-1">
          {ENTITIES.map((e) => {
            const isActive = entity === e.id;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => onEntityChange(e.id)}
                aria-pressed={isActive}
                title={e.label}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12.5px] outline-none transition-colors",
                  "focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70",
                  isActive ? "text-[#1A2730]" : "text-[var(--jv-text-dim)] hover:text-[#B0CEE2]",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="entity-pill"
                    className="absolute inset-0 rounded-md bg-[#B0CEE2]"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: e.color }}
                    aria-hidden
                  />
                  <span className="font-medium">{e.short}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Menu di navigazione (solo mobile: a schermi grandi c'è la barra laterale) */}
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Apri la navigazione"
        className="flex items-center rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2 text-[var(--jv-text-dim)] outline-none transition-colors hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70 md:hidden"
      >
        <Menu className="h-4 w-4" aria-hidden />
      </button>

      {/* Ricerca globale Ctrl+K (guida P1: command palette unificata) */}
      <button
        type="button"
        onClick={onOpenPalette}
        className="hidden items-center gap-2 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1.5 text-[12.5px] text-[var(--jv-text-faint)] outline-none transition-colors hover:border-[var(--jv-border-strong)] hover:text-[var(--jv-text-dim)] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70 sm:flex"
      >
        <Search className="h-3.5 w-3.5" aria-hidden />
        <span>Cerca fatture, contatti, video…</span>
        <kbd className="jv-num flex items-center gap-0.5 rounded border border-[var(--jv-border)] bg-[var(--jv-panel-2)] px-1.5 py-0.5 text-[10px] text-[var(--jv-text-dim)]">
          <Command className="h-2.5 w-2.5" aria-hidden />K
        </kbd>
      </button>

      {/* Stato sistema + orologio Roma */}
      <div className="hidden items-center gap-3 border-l border-[var(--jv-border)] pl-3 xl:flex">
        <div className="flex items-center gap-1.5 rounded-md bg-[color-mix(in_oklab,var(--jv-ice)_8%,transparent)] px-2 py-1">
          <motion.span
            className="h-1.5 w-1.5 rounded-full bg-[#B0CEE2]"
            animate={{ opacity: [1, 0.45, 1] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            aria-hidden
          />
          <span className="jv-label flex items-center gap-1 !text-[var(--jv-text-dim)]">
            <Activity className="h-3 w-3" aria-hidden /> Sistema operativo
          </span>
        </div>
        <time
          className="jv-num text-[13px] tabular-nums text-[#B0CEE2]"
          dateTime={now?.toISOString() ?? undefined}
        >
          {now ? fmtTime(now) : "--:--"}
        </time>
        <span className="jv-label">Roma</span>
      </div>

      {/* Ricerca compatta su mobile */}
      <button
        type="button"
        onClick={onOpenPalette}
        aria-label="Apri ricerca globale"
        className="flex items-center rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-2 text-[var(--jv-text-dim)] outline-none hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70 sm:hidden"
      >
        <Search className="h-4 w-4" aria-hidden />
      </button>

      {/* Apri assistente (sotto 2xl il cassetto non è permanente) */}
      <button
        type="button"
        onClick={onToggleAssistant}
        aria-pressed={assistantOpen}
        aria-label="Apri o chiudi l'assistente JARVIS"
        className={cn(
          "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[12.5px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70",
          assistantOpen
            ? "border-[color-mix(in_oklab,var(--jv-orange)_50%,transparent)] bg-[var(--jv-orange-soft)] text-[#E95D2C]"
            : "border-[var(--jv-border-strong)] text-[var(--jv-text-dim)] hover:text-[#B0CEE2]",
        )}
      >
        <Sparkles className="h-4 w-4" aria-hidden />
        <span className="hidden md:inline">Assistente</span>
      </button>
    </header>
  );
}
