"use client";

import { motion } from "motion/react";
import { Check, FolderKanban, LayoutDashboard, Users, Video, Wallet, type LucideIcon } from "lucide-react";
import { ALL_TAG_IDS, NAV_TREE, PERIMETER_TAGS, type TagId } from "@/lib/jarvis/data";
import { cn } from "@/lib/utils";

/*
  Toolbar della scheda HUD (visibile a sezione aperta):
  · a sinistra le 4 MACRO AREE sempre raggiungibili — il modello di
    navigazione richiesto: cliccando un'altra area si apre la sua
    vista, ricliccando quella attiva si torna alle sole 4 macro aree
    (nucleo). Il toggle vive in page.tsx.
  · a destra i TAG dei perimetri (LBC, Genio, P.IVA, Privato): ogni
    informazione è etichettata; la visione d'insieme è la somma dei
    tag attivi, il filtro ne mostra solo alcuni (modello Notion).
*/

const MACRO_ICONS: Record<string, LucideIcon> = {
  soldi: Wallet,
  ufficio: Users,
  riunioni: Video,
  progetti: FolderKanban,
};

/* ── Barra macro aree ───────────────────────────────────────────────── */

export function MacroBar({
  active,
  onNavigate,
}: {
  active: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <nav aria-label="Macro aree" className="flex flex-wrap items-center gap-1.5">
      <span className="jv-label mr-1 hidden sm:inline">Aree</span>
      <button
        type="button"
        onClick={() => onNavigate("home")}
        aria-current={active === "home" ? "true" : undefined}
        className={cn(
          "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium outline-none transition-colors duration-200",
          "focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70",
          active === "home"
            ? "border-[#E95D2C]/90 bg-[#1A2730] text-[#E95D2C]"
            : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:border-[#B0CEE2]/50 hover:text-[#B0CEE2]",
        )}
      >
        <LayoutDashboard className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden md:inline">Nucleo</span>
        <span className="md:hidden">4 aree</span>
      </button>
      {NAV_TREE.map((s) => {
        const Icon = MACRO_ICONS[s.id] ?? LayoutDashboard;
        const isActive = active === s.id;
        const childActive = !isActive && s.subs.some((sub) => sub.id === active);
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onNavigate(s.id)}
            aria-current={isActive ? "true" : undefined}
            title={isActive ? "Riclicca per tornare alle 4 macro aree" : s.label}
            className={cn(
              "relative flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11.5px] font-semibold outline-none transition-colors duration-200",
              "focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70",
              isActive
                ? "border-[#E95D2C]/90 bg-[#1A2730] text-[#E95D2C]"
                : childActive
                  ? "border-[#B0CEE2]/60 bg-[#1A2730] text-[#B0CEE2]"
                  : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:border-[#B0CEE2]/50 hover:text-[#B0CEE2]",
            )}
          >
            {isActive && (
              <motion.span
                layoutId="macro-active-dot"
                className="absolute -inset-px rounded-full border border-[#E95D2C]/70"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                aria-hidden
              />
            )}
            <Icon className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">{s.label}</span>
            <span className="sm:hidden">{s.label.split(" ")[0]}</span>
          </button>
        );
      })}
    </nav>
  );
}

/* ── Filtro tag perimetri ───────────────────────────────────────────── */

function tagChipClasses(state: "active" | "inactive") {
  return state === "active"
    ? "border-[#B0CEE2]/70 bg-[color-mix(in_oklab,var(--jv-ice)_14%,#1A2730)] text-[#B0CEE2]"
    : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-faint)] hover:border-[#B0CEE2]/40 hover:text-[var(--jv-text-dim)]";
}

export function TagFilterBar({
  active,
  onChange,
}: {
  active: TagId[];
  onChange: (tags: TagId[]) => void;
}) {
  const allOn = ALL_TAG_IDS.every((t) => active.includes(t));
  const toggle = (id: TagId) => {
    if (active.includes(id)) {
      /* Mai zero tag attivi: l'ultimo attivo selezionato ripristina l'insieme. */
      const next = active.filter((t) => t !== id);
      onChange(next.length === 0 ? ALL_TAG_IDS : next);
      return;
    }
    onChange([...active, id]);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtro perimetri">
      <span
        className={cn(
          "jv-label flex items-center gap-1.5 rounded-full border px-2.5 py-1.5",
          allOn
            ? "border-[#E95D2C]/60 bg-[var(--jv-orange-soft)] !text-[#E95D2C]"
            : "border-[var(--jv-border)] bg-[var(--jv-inset)]",
        )}
        title={
          allOn
            ? "Visione d'insieme: tutti i perimetri combinati"
            : "Filtro attivo: solo i perimetri selezionati"
        }
      >
        {allOn ? "Insieme" : "Filtro"}
      </span>
      {PERIMETER_TAGS.map((tag) => {
        const on = active.includes(tag.id);
        return (
          <button
            key={tag.id}
            type="button"
            onClick={() => toggle(tag.id)}
            aria-pressed={on}
            title={tag.label}
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium outline-none transition-colors duration-200",
              "focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70",
              tagChipClasses(on ? "active" : "inactive"),
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: tag.color }} aria-hidden />
            <span>{tag.short}</span>
            {on && <Check className="h-3 w-3 text-[#E95D2C]" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}

/* ── Riga unica: macro aree + filtro tag ────────────────────────────── */

export function SectionToolbar({
  active,
  onNavigate,
  tags,
  onTagsChange,
}: {
  active: string;
  onNavigate: (id: string) => void;
  tags: TagId[];
  onTagsChange: (tags: TagId[]) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-1"
    >
      <MacroBar active={active} onNavigate={onNavigate} />
      <TagFilterBar active={tags} onChange={onTagsChange} />
    </motion.div>
  );
}
