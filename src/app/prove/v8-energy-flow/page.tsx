"use client";

import { useState } from "react";
import {
  Camera,
  FileText,
  FolderUp,
  Monitor,
  SendHorizontal,
  Smartphone,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  ── V8 · Flusso NAS (ZEUS-X) + Prompt (Schermata iniziale snella) ───────
  Ispirata a:
  · pin/746471707034855031 (ZEUS-X Energy Flow Bento Grid)
  · pin/746471707034855131 (AI Task Tracker greeting)
  · pin/746471707034855074 (Palette Topographic Navy & Ochre: #07111D, #38444D, #E5E5DF, #DB9941)
*/

interface FlowSource {
  id: string;
  label: string;
  detail: string;
  targetId: string;
  preview: string;
}

const SOURCES: FlowSource[] = [
  {
    id: "telegram",
    label: "Telegram Foto",
    detail: "Scontrini & pedaggi A14",
    targetId: "trasferte",
    preview: "Rimini → Bologna (119 km + 15 int.) = 81,57 € + 8,90 € → /NAS/Trasferte_2026/",
  },
  {
    id: "zoom",
    label: "Zoom Video",
    detail: "Clip lezioni & QBR",
    targetId: "video",
    preview: "Whisper + indicizzazione FTS5 → /NAS/Archivio_Video_Zoom/ (2.146 clip)",
  },
  {
    id: "f24",
    label: "PDF / F24",
    detail: "Deleghe & fatture SDI",
    targetId: "fisco",
    preview: "Estrazione scadenza 16/12 (8.240,00 €) → /NAS/F24_Adempimenti/",
  },
];

const TARGETS = [
  { id: "trasferte", label: "/NAS/Trasferte_2026", stat: "9.098,45 € · 117 tratte" },
  { id: "fisco", label: "/NAS/F24_Adempimenti", stat: "2 scadenze 16/12" },
  { id: "video", label: "/NAS/Archivio_Video", stat: "3,84 / 8 TB · 2.146 clip" },
  { id: "ufficio", label: "/NAS/Ufficio_Postazioni", stat: "5 / 7 attive" },
];

export default function V8EnergyFlowPage() {
  const [activeSourceId, setActiveSourceId] = useState<string>("telegram");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  const activeSource = SOURCES.find((s) => s.id === activeSourceId) ?? SOURCES[0];
  const isMobile = viewport === "mobile";

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setReply(`Flusso avviato: "${prompt.trim()}" → instradamento verso ${TARGETS.find((t) => t.id === activeSource.targetId)?.label}`);
    setPrompt("");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#07111D] text-[#E5E5DF]">
      {/* TopBar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#38444D]/45 bg-[#0A1726] px-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#DB9941] shadow-[0_0_12px_#DB9941]" />
          <span className="text-[14px] font-semibold tracking-tight">JARVIS</span>
          <span className="hidden rounded-full border border-[#38444D] bg-[#07111D] px-2.5 py-0.5 text-[11px] text-[#DB9941] sm:inline">
            Pipeline NAS
          </span>
        </div>

        <div className="flex items-center rounded-full border border-[#38444D] bg-[#07111D] p-0.5">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
              !isMobile ? "bg-[#DB9941] text-[#07111D]" : "text-[#E5E5DF]/70 hover:text-white",
            )}
          >
            <Monitor className="h-3 w-3" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
              isMobile ? "bg-[#DB9941] text-[#07111D]" : "text-[#E5E5DF]/70 hover:text-white",
            )}
          >
            <Smartphone className="h-3 w-3" />
            <span>Telefono</span>
          </button>
        </div>
      </header>

      {/* Workspace */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-5">
        <div
          className={cn(
            "flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#38444D]/50 bg-[#0B1828] transition-all duration-300",
            isMobile ? "max-h-[760px] max-w-[390px] rounded-[30px] border-[5px] border-[#38444D]" : "max-w-[1120px]",
          )}
        >
          {/* Intestazione + Gauge NAS */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#38444D]/40 px-5 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#DB9941]">
                Buongiorno · Stato Flussi
              </p>
              <h1 className="mt-0.5 text-[19px] font-semibold text-[#E5E5DF]">
                Cosa instrado o controllo oggi?
              </h1>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#38444D]/50 bg-[#07111D] px-3.5 py-2">
              <div className="relative flex h-10 w-10 items-center justify-center">
                <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
                  <circle cx="18" cy="18" r="15" fill="none" stroke="#38444D" strokeWidth="3" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke="#DB9941"
                    strokeWidth="3"
                    strokeDasharray="48 100"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="jv-num absolute text-[10px] font-bold text-[#E5E5DF]">48%</span>
              </div>
              <div>
                <p className="text-[10.5px] text-[#E5E5DF]/65">Storage NAS</p>
                <p className="jv-num text-[12.5px] font-semibold text-[#E5E5DF]">3,84 / 8 TB</p>
              </div>
            </div>
          </div>

          {/* Energy Flow Grid */}
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            <div
              className={cn(
                "grid items-center gap-4",
                isMobile ? "grid-cols-1" : "grid-cols-1 md:grid-cols-12",
              )}
            >
              {/* Sorgenti a sinistra */}
              <div className={cn("space-y-2.5", !isMobile && "md:col-span-4")}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E5E5DF]/55">
                  Sorgenti in ingresso
                </p>
                {SOURCES.map((src) => {
                  const active = src.id === activeSourceId;
                  const Icon = src.id === "telegram" ? Camera : src.id === "zoom" ? Video : FileText;
                  return (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => setActiveSourceId(src.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors",
                        active
                          ? "border-[#DB9941] bg-[#13253A]"
                          : "border-[#38444D]/45 bg-[#07111D] hover:border-[#DB9941]/50",
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[#DB9941]" : "text-[#E5E5DF]/60")} />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#E5E5DF]">{src.label}</p>
                        <p className="text-[11px] text-[#E5E5DF]/60">{src.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Flusso centrale SVG (stile ZEUS-X) */}
              {!isMobile && (
                <div className="flex flex-col items-center justify-center md:col-span-4">
                  <svg viewBox="0 0 260 180" className="w-full max-w-[260px]">
                    <path d="M 10 35 C 80 35, 70 90, 110 90" fill="none" stroke={activeSourceId === "telegram" ? "#DB9941" : "#38444D"} strokeWidth={activeSourceId === "telegram" ? 2.5 : 1.2} />
                    <path d="M 10 90 L 110 90" fill="none" stroke={activeSourceId === "zoom" ? "#DB9941" : "#38444D"} strokeWidth={activeSourceId === "zoom" ? 2.5 : 1.2} />
                    <path d="M 10 145 C 80 145, 70 90, 110 90" fill="none" stroke={activeSourceId === "f24" ? "#DB9941" : "#38444D"} strokeWidth={activeSourceId === "f24" ? 2.5 : 1.2} />

                    <path d="M 150 90 C 190 90, 190 28, 250 28" fill="none" stroke={activeSource.targetId === "trasferte" ? "#DB9941" : "#38444D"} strokeWidth={activeSource.targetId === "trasferte" ? 2.5 : 1.2} />
                    <path d="M 150 90 C 190 90, 190 70, 250 70" fill="none" stroke={activeSource.targetId === "fisco" ? "#DB9941" : "#38444D"} strokeWidth={activeSource.targetId === "fisco" ? 2.5 : 1.2} />
                    <path d="M 150 90 C 190 90, 190 112, 250 112" fill="none" stroke={activeSource.targetId === "video" ? "#DB9941" : "#38444D"} strokeWidth={activeSource.targetId === "video" ? 2.5 : 1.2} />
                    <path d="M 150 90 C 190 90, 190 152, 250 152" fill="none" stroke="#38444D" strokeWidth="1.2" />

                    <circle cx="130" cy="90" r="26" fill="#07111D" stroke="#DB9941" strokeWidth="2" />
                    <text x="130" y="94" textAnchor="middle" className="fill-[#E5E5DF] text-[9.5px] font-bold">
                      JARVIS
                    </text>
                  </svg>
                </div>
              )}

              {/* Destinazioni NAS a destra */}
              <div className={cn("space-y-2", !isMobile && "md:col-span-4")}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E5E5DF]/55">
                  Destinazioni NAS
                </p>
                {TARGETS.map((t) => {
                  const active = t.id === activeSource.targetId;
                  return (
                    <div
                      key={t.id}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 transition-colors",
                        active
                          ? "border-[#DB9941] bg-[#13253A]"
                          : "border-[#38444D]/45 bg-[#07111D]",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <FolderUp className={cn("h-3.5 w-3.5", active ? "text-[#DB9941]" : "text-[#E5E5DF]/50")} />
                        <code className="jv-num text-[11.5px] font-semibold text-[#E5E5DF]">{t.label}</code>
                      </div>
                      <p className="jv-num mt-0.5 pl-5 text-[11px] text-[#E5E5DF]/65">{t.stat}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Anteprima flusso attivo */}
            <div className="mt-4 rounded-xl border border-[#DB9941]/40 bg-[#07111D] px-4 py-2.5 text-[12px] text-[#E5E5DF]">
              <span className="font-semibold text-[#DB9941]">Flusso selezionato: </span>
              {activeSource.preview}
            </div>
          </div>

          {/* Barra prompt */}
          <div className="border-t border-[#38444D]/40 bg-[#0A1726] px-4 py-3 sm:px-6">
            {reply && (
              <p className="mb-2 text-[12px] text-[#DB9941]">{reply}</p>
            )}
            <form
              onSubmit={handleAsk}
              className="flex items-center gap-2 rounded-xl border border-[#38444D] bg-[#07111D] px-3 py-1.5"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ordina un flusso o chiedi un dato a JARVIS…"
                className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-[#E5E5DF] outline-none placeholder:text-[#E5E5DF]/40"
              />
              <button
                type="submit"
                aria-label="Invia"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#DB9941] text-[#07111D]"
              >
                <SendHorizontal className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
