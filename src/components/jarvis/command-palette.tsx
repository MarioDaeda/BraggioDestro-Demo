"use client";

import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { COMMANDS, type CommandEntry } from "@/lib/jarvis/data";
import { useToast } from "@/hooks/use-toast";

/*
  Command Palette globale (Ctrl+K / Cmd+K) — guida P1 della ricerca:
  ricerca unificata su azioni, navigazione, contatti, fatture SDI,
  metadati e trascrizioni dell'archivio video.
*/

const GROUP_ORDER = [
  "Azioni rapide",
  "Navigazione",
  "Contatti",
  "Fatture SDI",
  "Archivio video",
];

/* Le voci di navigazione pilotano la scena orbitale (tuffo nel settore). */
const NAV_TARGETS: Record<string, string> = {
  "Vai a Finanza": "finanza",
  "Vai a Riunioni e Zoom": "riunioni",
  "Vai a Postazioni": "postazioni",
  "Vai ad Archivio Video": "video",
  "Vai al CRM": "crm",
};

export function CommandPalette({
  open,
  onOpenChange,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onNavigate?: (id: string) => void;
}) {
  const { toast } = useToast();

  const run = (entry: CommandEntry) => {
    const target = NAV_TARGETS[entry.label];
    if (target) {
      onOpenChange(false);
      onNavigate?.(target);
      return;
    }
    onOpenChange(false);
    toast({
      title: `Mockup · "${entry.label}"`,
      description: `Azione registrata: ${entry.hint}. Il routing reale verrà cablato negli sprint successivi.`,
    });
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Ricerca globale JARVIS"
      description="Cerca tra azioni, contatti, fatture e archivio video"
      className="top-[12%] max-w-[640px] translate-y-0 !border-[var(--jv-border-strong)] bg-[var(--popover)]"
    >
      <CommandInput placeholder="Cerca fatture, contatti, postazioni, video e trascrizioni…" />
      <CommandList className="max-h-[420px]">
        <CommandEmpty>Nessun risultato. Prova con un nome, un importo o un periodo.</CommandEmpty>
        {GROUP_ORDER.map((group) => (
          <CommandGroup key={group} heading={group}>
            {COMMANDS.filter((c) => c.group === group).map((c) => (
              <CommandItem
                key={c.label}
                value={`${c.label} ${c.hint} ${c.keywords ?? ""}`}
                onSelect={() => run(c)}
                className="gap-3 text-[13px]"
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[#B0CEE2]">{c.label}</span>
                  <span className="jv-label truncate">{c.hint}</span>
                </div>
                <span className="jv-label shrink-0 opacity-60">{c.group}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      <div className="flex items-center justify-between border-t border-[var(--jv-border)] px-4 py-2">
        <span className="jv-label">↑ ↓ per navigare · ↵ per aprire · esc per chiudere</span>
        <span className="jv-label">Ricerca unificata · guida P1</span>
      </div>
    </CommandDialog>
  );
}
