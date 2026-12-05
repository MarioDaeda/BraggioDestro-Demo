"use client";

import { useMemo, useState } from "react";
import {
  FolderKanban,
  FolderOpen,
  HardDrive,
  Landmark,
  Monitor,
  SendHorizontal,
  Smartphone,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  ── V10 · CY-FOCUS Wireframe Core (Schermata iniziale snella) ─────────
  Ispirata a pin/746471707034896845 ("CY - FOCUS"):
  · Superfici ossidiana #0E0D0D / #161414 + arancio bruciato #E85D24
  · Bordi 1px hairline + slim rail sinistra + sfera wireframe a punti SVG
  · Switch "Essenziale | Avanzata"
*/

const MODULES = [
  {
    id: "core",
    label: "Core",
    icon: Sparkles,
    nas: "/NAS/",
    stat: "4 rami attivi · 3 da confermare",
    subs: ["Chat linguaggio naturale", "Coda archiviazione NAS", "Stato agenti"],
  },
  {
    id: "soldi",
    label: "Soldi",
    icon: Landmark,
    nas: "/NAS/Amministrazione_Finanza/",
    stat: "9.098,45 € rimborsi KM · 73.540,00 € cassa",
    subs: ["Liquidità consolidata", "Scadenze F24 (16/12)", "Costi fissi", "Rimborsi 2026 (117)"],
  },
  {
    id: "ufficio",
    label: "Ufficio",
    icon: Users,
    nas: "/NAS/Ufficio_Collaboratori/",
    stat: "5 / 7 postazioni attive",
    subs: ["Postazioni studio", "Tutor & Collaboratori", "CRM Contatti"],
  },
  {
    id: "riunioni",
    label: "Riunioni",
    icon: Video,
    nas: "/NAS/Archivio_Video_Zoom/",
    stat: "2.146 video catalogati · 4 oggi",
    subs: ["Riunioni future", "Note di sala", "Archivio video AI"],
  },
  {
    id: "progetti",
    label: "Progetti",
    icon: FolderKanban,
    nas: "/NAS/Progetti_Braggio/",
    stat: "Monitor Braggio 2.0",
    subs: ["Monitor Braggio 2.0", "Pipeline Whisper"],
  },
  {
    id: "nas",
    label: "NAS",
    icon: HardDrive,
    nas: "/NAS/",
    stat: "3,84 / 8 TB utilizzati (48%)",
    subs: ["Trasferte_2026", "F24_Adempimenti", "Archivio_Video_Zoom", "Inbox_AI"],
  },
];

function buildWireframeDots(): Array<{ x: string; y: string; r: string; hot: boolean }> {
  const dots: Array<{ x: string; y: string; r: string; hot: boolean }> = [];
  const rings = [-60, -35, -12, 12, 35, 60];
  for (const lat of rings) {
    const latRad = (lat * Math.PI) / 180;
    const ringR = Math.cos(latRad) * 96;
    const cy = 120 + Math.sin(latRad) * 96;
    const count = Math.max(6, Math.round(Math.cos(latRad) * 18));
    for (let i = 0; i < count; i++) {
      const lonRad = (i / count) * Math.PI * 2;
      const x = 120 + Math.cos(lonRad) * ringR;
      const depth = Math.sin(lonRad);
      if (depth > -0.25) {
        dots.push({
          x: x.toFixed(2),
          y: cy.toFixed(2),
          r: (depth > 0.45 ? 2.2 : 1.4).toFixed(2),
          hot: Math.abs(lat) <= 15 && depth > 0.5,
        });
      }
    }
  }
  return dots;
}

export default function V10CyFocusPage() {
  const [activeId, setActiveId] = useState("core");
  const [mode, setMode] = useState<"essenziale" | "avanzata">("essenziale");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  const dots = useMemo(() => buildWireframeDots(), []);
  const activeMod = MODULES.find((m) => m.id === activeId) ?? MODULES[0];
  const isMobile = viewport === "mobile";

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setReply(`Azione su ${activeMod.label}: "${prompt.trim()}" → ${activeMod.nas}`);
    setPrompt("");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0E0D0D] text-[#F2EFE9]">
      {/* TopBar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#141212] px-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E85D24]" />
          <span className="text-[14px] font-semibold tracking-tight">JARVIS</span>
          <span className="hidden rounded border border-white/10 bg-[#0E0D0D] px-2 py-0.5 text-[10.5px] uppercase tracking-wider text-[#E85D24] sm:inline">
            CY-FOCUS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-full border border-white/10 bg-[#0E0D0D] p-0.5 sm:flex">
            {(["essenziale", "avanzata"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-medium capitalize",
                  mode === m ? "bg-[#E85D24] text-white" : "text-stone-400 hover:text-white",
                )}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex rounded-full border border-white/10 bg-[#0E0D0D] p-0.5">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                !isMobile ? "bg-[#E85D24] text-white" : "text-stone-400",
              )}
            >
              <Monitor className="h-3 w-3" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                isMobile ? "bg-[#E85D24] text-white" : "text-stone-400",
              )}
            >
              <Smartphone className="h-3 w-3" />
              <span>Telefono</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-5">
        <div
          className={cn(
            "flex h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141212] transition-all duration-300",
            isMobile ? "max-h-[760px] max-w-[390px] flex-col rounded-[30px] border-[5px] border-white/20" : "max-w-[1140px] flex-col md:flex-row",
          )}
        >
          {/* Slim Rail */}
          <aside
            className={cn(
              "flex shrink-0 border-white/10 bg-[#0E0D0D]",
              isMobile
                ? "flex-row justify-around border-b px-2 py-2"
                : "flex-row justify-around border-b px-2 py-2 md:w-20 md:flex-col md:justify-start md:gap-2 md:border-b-0 md:border-r md:py-4",
            )}
          >
            {MODULES.map((m) => {
              const active = m.id === activeId;
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveId(m.id)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[10.5px] font-medium transition-colors",
                    active
                      ? "bg-[#E85D24]/15 text-[#E85D24]"
                      : "text-stone-400 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Area Centrale + Prompt */}
          <div className="flex min-h-0 flex-1 flex-col justify-between">
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <div className={cn("grid items-center gap-5", isMobile ? "grid-cols-1" : "grid-cols-1 md:grid-cols-12")}>
                {/* Sfera Wireframe */}
                <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0E0D0D] p-4", !isMobile && "md:col-span-5")}>
                  <svg viewBox="0 0 240 240" className="h-[210px] w-[210px]">
                    <circle cx="120" cy="120" r="102" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <ellipse cx="120" cy="120" rx="102" ry="34" fill="none" stroke="#E85D24" strokeOpacity="0.3" strokeWidth="1" />
                    {dots.map((d, idx) => (
                      <circle
                        key={idx}
                        cx={d.x}
                        cy={d.y}
                        r={d.r}
                        fill={d.hot ? "#E85D24" : "#F2EFE9"}
                        fillOpacity={d.hot ? 0.95 : 0.45}
                      />
                    ))}
                  </svg>
                  <p className="jv-num mt-1 text-[11px] text-stone-400">{activeMod.nas}</p>
                </div>

                {/* Sottosezioni & Stato */}
                <div className={cn("space-y-3", !isMobile && "md:col-span-7")}>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E85D24]">
                      Modulo {activeMod.label} · {mode}
                    </p>
                    <h2 className="mt-0.5 text-[20px] font-semibold text-white">
                      {activeMod.stat}
                    </h2>
                  </div>

                  <div className="space-y-2">
                    {activeMod.subs.map((sub) => (
                      <div
                        key={sub}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0E0D0D] px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="flex items-center gap-2 font-medium text-[#F2EFE9]">
                          <FolderOpen className="h-3.5 w-3.5 text-[#E85D24]" />
                          {sub}
                        </span>
                        {mode === "avanzata" && (
                          <code className="jv-num text-[10.5px] text-stone-400">{activeMod.nas}</code>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Prompt Bar */}
            <div className="border-t border-white/10 bg-[#0E0D0D] px-4 py-3">
              {reply && <p className="mb-2 text-[12px] text-[#E85D24]">{reply}</p>}
              <form
                onSubmit={handleAsk}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#141212] px-3 py-1.5"
              >
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={`Ordina o chiedi su ${activeMod.label}…`}
                  className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-stone-500"
                />
                <button
                  type="submit"
                  aria-label="Invia"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E85D24] text-white"
                >
                  <SendHorizontal className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
