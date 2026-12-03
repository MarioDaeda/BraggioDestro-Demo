"use client";

import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Landmark, Scale, Wallet } from "lucide-react";
import { AreaSparkline } from "@/components/charts/sparkline";
import { type FinanceFrame } from "@/lib/jarvis/data";
import { fmtEUR, fmtEURCompact } from "@/lib/jarvis/format";
import { AnimatedNumber } from "./motion-primitives";
import { cn } from "@/lib/utils";

/*
  Widget finanziario con "doppia cornice" (guida P0 della ricerca di usabilità):
  Saldo conto + Uscite certe a 30 gg + Margine libero reale sempre insieme,
  stessa scala, unità costanti, chip di sede/periodo visibili.
  Il frame arriva dal filtro tag (financeFrameForTags): la cornice reagisce
  ai perimetri selezionati senza alcuno switcher di contesto.
*/

export function FinanceWidget({ frame: fin }: { frame: FinanceFrame }) {
  const trendRows = fin.trend.map((v, i) => ({ i, v }));

  return (
    <section
      aria-label="Finanza: saldo, uscite certe e margine libero"
      className="jv-panel jv-corners flex flex-col p-5"
    >
      {/* Intestazione + chip di contesto */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Landmark className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Finanza
        </h2>
        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11.5px] text-[var(--jv-text-dim)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B0CEE2]" aria-hidden />
            {fin.chips.sede}
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11.5px] text-[var(--jv-text-dim)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#45586C]" aria-hidden />
            {fin.chips.periodo}
          </span>
        </div>
      </div>

      {/* Tripla cornice: saldo · uscite certe · margine libero */}
      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-3">
        <motion.div
          className="flex flex-col justify-between rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-3.5"
          initial={false}
        >
          <p className="jv-label flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5" aria-hidden /> Saldo conto
          </p>
          <AnimatedNumber
            value={fin.saldo}
            format={fmtEURCompact}
            className="jv-num mt-2 block text-[clamp(1.35rem,2.2vw,1.7rem)] font-semibold leading-none text-[#B0CEE2]"
            delay={0.15}
          />
          <p className="jv-num mt-1 text-[11.5px] text-[var(--jv-text-faint)]">{fmtEUR(fin.saldo)}</p>
          <p
            className={cn(
              "jv-num mt-2 flex items-center gap-1 text-[11.5px]",
              fin.variazioneMese >= 0 ? "text-[#B0CEE2]" : "text-[#E95D2C]",
            )}
          >
            {fin.variazioneMese >= 0 ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />
            )}
            {fin.variazioneMese >= 0 ? "+" : "−"}
            {fmtEUR(Math.abs(fin.variazioneMese))} ({fin.variazionePct >= 0 ? "+" : "−"}
            {Math.abs(fin.variazionePct).toLocaleString("it-IT", { minimumFractionDigits: 1 })}%) · 30 gg
          </p>
        </motion.div>

        <motion.div className="flex flex-col justify-between rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-3.5">
          <p className="jv-label flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5" aria-hidden /> Uscite certe
          </p>
          <AnimatedNumber
            value={fin.usciteCerte}
            format={fmtEURCompact}
            className="jv-num mt-2 block text-[clamp(1.35rem,2.2vw,1.7rem)] font-semibold leading-none text-[var(--jv-text-dim)]"
            delay={0.3}
          />
          <p className="jv-num mt-1 text-[11.5px] text-[var(--jv-text-faint)]">{fmtEUR(fin.usciteCerte)}</p>
          <p className="mt-2 text-[11.5px] text-[var(--jv-text-faint)]">
            {fin.componentiUscite.length} impegni pianificati · 30 gg
          </p>
        </motion.div>

        {/* Margine libero reale: la cifra di decisione, evidenziata */}
        <motion.div
          className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-[color-mix(in_oklab,var(--jv-ice)_45%,transparent)] bg-[color-mix(in_oklab,var(--jv-ice)_7%,transparent)] p-3.5"
          animate={{}}
        >
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(120% 90% at 85% 0%, rgba(176,206,226,0.16), transparent 60%)",
            }}
          />
          <p className="jv-label flex items-center gap-1.5 text-[var(--jv-text-dim)]">
            <Landmark className="h-3.5 w-3.5 text-[#B0CEE2]" aria-hidden /> Margine libero reale
          </p>
          <AnimatedNumber
            value={fin.margineLibero}
            format={fmtEURCompact}
            className="jv-num relative mt-2 block text-[clamp(1.5rem,2.6vw,1.9rem)] font-bold leading-none text-[#B0CEE2]"
            delay={0.45}
          />
          <p className="jv-num relative mt-1 text-[11.5px] text-[var(--jv-text-dim)]">
            {fmtEUR(fin.margineLibero)}
          </p>
          <p className="relative mt-2 text-[11.5px] text-[var(--jv-text-dim)]">
            Saldo − uscite certe · acquirevole
          </p>
        </motion.div>
      </div>

      {/* Andamento saldo 30 giorni (sparkline Bklit) */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between">
          <p className="jv-label">Andamento saldo · 30 giorni</p>
          <p className="jv-label">Agg. {fin.aggiornamento}</p>
        </div>
        <AreaSparkline
          data={trendRows}
          dataKey="v"
          height={76}
          color="#B0CEE2"
          fill="gradient"
          fillOpacity={0.22}
          strokeWidth={1.8}
          endDot
          dataTransitionDuration={500}
          aria-label={`Andamento del saldo ${fin.chips.sede} negli ultimi 30 giorni, da ${fmtEURCompact(fin.trend[0])} a ${fmtEURCompact(fin.trend[fin.trend.length - 1])}`}
        />
      </div>

      {/* Componenti uscite certe (divulgazione progressiva: prime 4 voci) */}
      <div className="mt-4 border-t border-[var(--jv-border)] pt-3">
        <p className="jv-label mb-2">Composizione uscite certe</p>
        <ul className="space-y-1.5">
          {fin.componentiUscite.slice(0, 4).map((c, i) => (
            <motion.li
              key={c.label}
              className="flex items-center justify-between gap-3 text-[12.5px]"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55 + i * 0.08, duration: 0.4 }}
            >
              <span className="flex min-w-0 items-center gap-2 text-[var(--jv-text-dim)]">
                <span className="h-1 w-1 shrink-0 rounded-full bg-[#45586C]" aria-hidden />
                <span className="truncate">{c.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2.5">
                <span className="jv-num text-[11px] text-[var(--jv-text-faint)]">{c.due}</span>
                <span className="jv-num text-[#B0CEE2]">{fmtEUR(c.amount)}</span>
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
