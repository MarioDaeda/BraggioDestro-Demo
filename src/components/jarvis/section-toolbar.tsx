"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ALL_TAG_IDS, NAV_TREE, PERIMETER_TAGS, type TagId } from "@/lib/jarvis/data";

/*
  Barra della scheda HUD, su una sola riga, costruita su shadcn/ui e Radix:
  · Tabs (Radix) per le macro aree. Cliccare un'altra area apre la sua
    vista, ricliccare quella attiva torna alle 4 aree: Radix non emette
    onValueChange sul tab già attivo, quindi il toggle sta nell'onClick
    e vive in page.tsx.
  · ToggleGroup multiplo (Radix) per i perimetri LBC, Genio, P.IVA,
    Privato. La visione d'insieme è la somma dei perimetri attivi.
*/

/* ── Aree ───────────────────────────────────────────────────────────── */

export function MacroBar({
  active,
  onNavigate,
}: {
  active: string;
  onNavigate: (id: string) => void;
}) {
  const items = [
    { id: "home", label: "Nucleo", short: "4 aree", subs: [] as { id: string }[] },
    ...NAV_TREE.map((s) => ({ id: s.id, label: s.label, short: s.label.split(" ")[0], subs: s.subs })),
  ];
  const current = items.find((s) => s.id === active || s.subs.some((sub) => sub.id === active))?.id ?? "home";

  return (
    <Tabs value={current} aria-label="Aree">
      <TabsList className="h-auto w-fit flex-wrap justify-start gap-x-5 gap-y-0 rounded-none bg-transparent p-0">
        {items.map((s) => (
          <Tooltip key={s.id}>
            <TooltipTrigger asChild>
              <TabsTrigger
                value={s.id}
                onClick={() => onNavigate(s.id)}
                className="relative h-auto flex-none rounded-none border-0 bg-transparent px-0 py-1.5 text-[13px] font-medium text-[var(--jv-text-dim)] shadow-none transition-colors hover:text-[var(--jv-ink)] focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt-bright)]/60 data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-[var(--jv-cobalt)] data-[state=active]:shadow-none"
              >
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sm:hidden">{s.short}</span>
                {current === s.id && (
                  <motion.span
                    layoutId="area-underline"
                    className="absolute inset-x-0 -bottom-px h-[2px] bg-[var(--jv-cobalt)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden
                  />
                )}
              </TabsTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {current === s.id && s.id !== "home" ? "Riclicca per tornare alle 4 aree" : s.label}
            </TooltipContent>
          </Tooltip>
        ))}
      </TabsList>
    </Tabs>
  );
}

/* ── Filtro perimetri ───────────────────────────────────────────────── */

export function TagFilterBar({
  active,
  onChange,
}: {
  active: TagId[];
  onChange: (tags: TagId[]) => void;
}) {
  const allOn = ALL_TAG_IDS.every((t) => active.includes(t));

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button
        type="button"
        variant="link"
        size="sm"
        onClick={() => onChange(ALL_TAG_IDS)}
        disabled={allOn}
        className="h-auto p-0 py-1 text-[12px] font-medium text-[var(--jv-cobalt)] underline decoration-[var(--jv-cobalt)]/40 underline-offset-4 hover:decoration-[var(--jv-cobalt)] disabled:opacity-100 data-[all=true]:font-semibold data-[all=true]:text-[var(--jv-ink)] data-[all=true]:no-underline"
        data-all={allOn}
      >
        Tutti i perimetri
      </Button>
      <ToggleGroup
        type="multiple"
        value={active}
        onValueChange={(next) => {
          /* Mai zero perimetri attivi: togliere l'ultimo ripristina l'insieme. */
          onChange(next.length === 0 ? ALL_TAG_IDS : (next as TagId[]));
        }}
        aria-label="Filtro perimetri"
        className="flex-wrap gap-x-1"
      >
        {PERIMETER_TAGS.map((tag) => (
          <Tooltip key={tag.id}>
            <TooltipTrigger asChild>
              <ToggleGroupItem
                value={tag.id}
                aria-label={tag.label}
                className="group/tag h-auto flex-none gap-1.5 rounded-md px-2 py-1 text-[12px] font-normal text-[var(--jv-text-faint)] hover:bg-transparent hover:text-[var(--jv-text-dim)] data-[state=on]:bg-transparent data-[state=on]:font-medium data-[state=on]:text-[var(--jv-ink)]"
              >
                <span
                  className="h-2 w-2 rounded-full border transition-colors group-data-[state=off]/tag:!bg-transparent"
                  style={{ borderColor: tag.color, background: tag.color }}
                  aria-hidden
                />
                {tag.short}
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent side="bottom">{tag.label}</TooltipContent>
          </Tooltip>
        ))}
      </ToggleGroup>
    </div>
  );
}

/* ── Riga unica: aree e filtro ──────────────────────────────────────── */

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
      className="flex shrink-0 flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-[var(--jv-border)]"
    >
      <MacroBar active={active} onNavigate={onNavigate} />
      <TagFilterBar active={tags} onChange={onTagsChange} />
    </motion.div>
  );
}
