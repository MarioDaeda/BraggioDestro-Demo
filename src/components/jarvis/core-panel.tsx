"use client";

import { motion } from "motion/react";
import { Camera, Command, Sparkles } from "lucide-react";
import { JarvisCore } from "./jarvis-core";
import { ENTITIES, type EntityId } from "@/lib/jarvis/data";
import { fmtEUR } from "@/lib/jarvis/format";

/*
  Pannello del nucleo: il centro visivo della home (anelli concentrici
  dell'art direction) + azioni rapide sull'assistente.
*/

export function CorePanel({
  listening,
  onToggleListening,
  onOpenPalette,
  entity,
}: {
  listening: boolean;
  onToggleListening: () => void;
  onOpenPalette: () => void;
  entity: EntityId;
}) {
  const e = ENTITIES.find((x) => x.id === entity) ?? ENTITIES[0];

  return (
    <section
      aria-label="Nucleo JARVIS: assistente vocale e azioni rapide"
      className="jv-panel jv-corners relative flex flex-col items-center justify-between overflow-hidden p-5"
    >
      <div className="jv-grid-bg pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative z-10 flex w-full items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Sparkles className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Nucleo JARVIS
        </h2>
        <span className="jv-num flex items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] text-[var(--jv-text-dim)]">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: e.color }} aria-hidden />
          {e.label} · {fmtEUR(e.balance)}
        </span>
      </div>

      <div className="relative z-10 py-6">
        <JarvisCore listening={listening} onToggle={onToggleListening} />
      </div>

      <div className="relative z-10 flex w-full flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onToggleListening}
            className="flex items-center gap-2 rounded-lg bg-[#E95D2C] px-3.5 py-2 text-[12.5px] font-semibold text-white outline-none transition-colors hover:bg-[#f06a3a] focus-visible:ring-2 focus-visible:ring-[#E95D2C]/70"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden />
            Registra una spesa
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenPalette}
            className="flex items-center gap-2 rounded-lg border border-[var(--jv-border-strong)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--jv-text-dim)] outline-none transition-colors hover:border-[#B0CEE2]/50 hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <Command className="h-3.5 w-3.5" aria-hidden />
            Comandi rapidi
            <kbd className="jv-num rounded border border-[var(--jv-border)] bg-[var(--jv-inset)] px-1 py-0.5 text-[9.5px]">
              Ctrl K
            </kbd>
          </motion.button>
        </div>
        <p className="jv-label max-w-[420px] text-center leading-relaxed">
          Assistente in italiano a voce e testo · risponde solo con dati delle API ·
          ogni azione richiede conferma
        </p>
      </div>
    </section>
  );
}
