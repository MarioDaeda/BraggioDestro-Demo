"use client";

import { useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  FileCheck2,
  FolderUp,
  SendHorizontal,
  Sparkles,
} from "lucide-react";
import type { DemoRole } from "@/components/prove/v3-orbital-core";
import { cn } from "@/lib/utils";

export interface AgentProcessItem {
  id: string;
  title: string;
  stage: "archiviazione" | "compilazione" | "trascrizione" | "completato";
  progress: number;
  nasPath: string;
  perimeter: string;
}

interface ActionPreset {
  id: string;
  label: string;
  kind: "Archiviazione NAS" | "Compilazione esterna";
  title: string;
  nasPath: string;
  perimeter: string;
  output: string;
  roles: DemoRole[];
}

const ACTION_PRESETS: ActionPreset[] = [
  {
    id: "preset-ocr-nas",
    label: "Archivia scontrino/fattura su NAS",
    kind: "Archiviazione NAS",
    title: "Estrai OCR & archivia documento in Amministrazione",
    nasPath: "/NAS/Genio_SRL/Fisco/2026-12/Fatture_Scontrini/",
    perimeter: "GENIO_SRL",
    output: "PDF rinominato + riga XML in Note_Spese_OCR",
    roles: ["OWNER", "SEGRETERIA"],
  },
  {
    id: "preset-f24-bozza",
    label: "Compila bozza F24 / nota spese",
    kind: "Compilazione esterna",
    title: "Precompila modulo esterno F24 & salva ricevuta su NAS",
    nasPath: "/NAS/Genio_SRL/F24_Adempimenti/2026-12/",
    perimeter: "GENIO_SRL",
    output: "Bozza F24 pronta per firma + log audit",
    roles: ["OWNER"],
  },
  {
    id: "preset-zoom-nas",
    label: "Cataloga video Zoom su NAS",
    kind: "Archiviazione NAS",
    title: "Trascrivi clip Zoom (Whisper) & archivia per materia",
    nasPath: "/NAS/Archivio_Video_Zoom/2026-12/Lezioni/",
    perimeter: "GENIO_SRL",
    output: "MP4 indicizzato + trascrizione FTS5 + capitoli AI",
    roles: ["OWNER", "SEGRETERIA", "TUTOR"],
  },
  {
    id: "preset-msg-collab",
    label: "Invia istruzioni esterne a tutor",
    kind: "Compilazione esterna",
    title: "Invia promemoria operativo su Telegram & salva ricevuta",
    nasPath: "/NAS/Ufficio_Collaboratori/Comunicazioni_2026-12/",
    perimeter: "OPERATIVO",
    output: "Messaggio inviato + ricevuta archiviata su NAS",
    roles: ["OWNER", "SEGRETERIA"],
  },
];

export interface V3AgentDispatcherProps {
  role: DemoRole;
  onDispatchJob: (job: AgentProcessItem) => void;
}

export function V3AgentDispatcher({ role, onDispatchJob }: V3AgentDispatcherProps) {
  const [prompt, setPrompt] = useState("");
  const [draft, setDraft] = useState<ActionPreset | null>(null);
  const [lastExecuted, setLastExecuted] = useState<string | null>(null);

  const visiblePresets = useMemo(
    () => ACTION_PRESETS.filter((p) => p.roles.includes(role)),
    [role],
  );

  const buildCustomDraft = (text: string): ActionPreset => {
    const clean = text.trim();
    const isVideo = /video|zoom|clip|lezion/i.test(clean);
    const isFisco = /f24|fattur|scontrin|tasse|iva|rimbors/i.test(clean);
    return {
      id: `custom-${Date.now()}`,
      label: clean,
      kind: isFisco || isVideo ? "Archiviazione NAS" : "Compilazione esterna",
      title: clean,
      nasPath: isVideo
        ? "/NAS/Archivio_Video_Zoom/2026-12/Inbox_AI/"
        : isFisco
          ? "/NAS/Genio_SRL/Fisco/2026-12/Inbox_AI/"
          : "/NAS/Ufficio_Collaboratori/Azioni_Esterne/",
      perimeter: role === "TUTOR" ? "TUTOR" : "GENIO_SRL",
      output: "Esecuzione agentica esterna + archiviazione automatica su NAS",
      roles: [role],
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLastExecuted(null);
    setDraft(buildCustomDraft(prompt));
  };

  const handleExecute = () => {
    if (!draft) return;
    const newJob: AgentProcessItem = {
      id: `AG-${Date.now().toString().slice(-4)}`,
      title: draft.title,
      stage: draft.kind === "Archiviazione NAS" ? "archiviazione" : "compilazione",
      progress: 24,
      nasPath: draft.nasPath,
      perimeter: draft.perimeter,
    };
    onDispatchJob(newJob);
    setLastExecuted(draft.nasPath);
    setDraft(null);
    setPrompt("");
  };

  return (
    <div className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
            <Sparkles className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
            Dispatcher Agentico · NAS &amp; Esterno
          </span>
          <span className="rounded-full bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--jv-cobalt)]">
            GenUI
          </span>
        </div>

        <p className="mt-1 text-[11.5px] text-[var(--jv-text-dim)]">
          Chiedi all&apos;agente di compilare moduli esterni o instradare file nella cartella NAS corretta.
        </p>

        {/* Prompt libero */}
        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-1.5">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Es. Archivia ricevuta Zoom su NAS…"
            className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 text-[12px] text-[var(--jv-ink)] outline-none transition-colors placeholder:text-[var(--jv-text-faint)] focus:border-[var(--jv-cobalt)]"
          />
          <button
            type="submit"
            aria-label="Prepara azione agentica"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-cobalt)] text-white transition-opacity hover:opacity-90"
          >
            <SendHorizontal className="h-4 w-4" aria-hidden />
          </button>
        </form>

        {/* Azioni rapide */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {visiblePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setLastExecuted(null);
                setDraft(preset);
              }}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors",
                draft?.id === preset.id
                  ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] text-[var(--jv-ink)]"
                  : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-ink)]",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generative UI Action Card (conferma esplicita prima di eseguire) */}
      {draft ? (
        <div className="rounded-xl border border-[color-mix(in_oklab,var(--jv-amber)_45%,transparent)] bg-[color-mix(in_oklab,var(--jv-amber)_8%,transparent)] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="jv-label !text-[var(--jv-amber-ink)]">
              {draft.kind} · Da confermare
            </span>
            <span className="jv-num rounded bg-[var(--jv-surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jv-ink)]">
              {draft.perimeter}
            </span>
          </div>

          <p className="mt-1.5 text-[12.5px] font-semibold text-[var(--jv-ink)]">
            {draft.title}
          </p>

          <div className="mt-2.5 space-y-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)]/80 p-2.5 text-[11px]">
            <div className="flex items-start gap-1.5">
              <FolderUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--jv-cobalt)]" aria-hidden />
              <div className="min-w-0">
                <span className="text-[var(--jv-text-faint)]">Destinazione NAS: </span>
                <code className="jv-num break-all font-medium text-[var(--jv-ink)]">
                  {draft.nasPath}
                </code>
              </div>
            </div>
            <div className="flex items-start gap-1.5">
              <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden />
              <span className="text-[var(--jv-text-dim)]">{draft.output}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleExecute}
              className="flex-1 rounded-lg bg-[var(--jv-cobalt)] px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Esegui &amp; Archivia
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]"
            >
              <Ban className="h-3.5 w-3.5" aria-hidden />
              <span>Annulla</span>
            </button>
          </div>
        </div>
      ) : lastExecuted ? (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-[12px]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden />
          <div className="min-w-0">
            <p className="font-semibold text-[var(--jv-ink)]">Azione inviata all&apos;agente</p>
            <p className="mt-0.5 truncate text-[11px] text-[var(--jv-text-dim)]">
              Monitora l&apos;avanzamento verso <code className="jv-num">{lastExecuted}</code> nella colonna Processi.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--jv-border)] bg-[var(--jv-inset)]/60 p-3 text-[11.5px] text-[var(--jv-text-dim)]">
          Seleziona un&apos;azione rapida o scrivi un comando: JARVIS prepara una scheda con il percorso NAS esatto prima di eseguire.
        </div>
      )}
    </div>
  );
}
