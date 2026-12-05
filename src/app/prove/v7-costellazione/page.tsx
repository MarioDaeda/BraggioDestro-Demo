"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  FolderOpen,
  Monitor,
  SendHorizontal,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  ── V7 · Costellazione Orb + Prompt (Schermata iniziale snella) ────────
  Ispirata a:
  · pin/746471707034854945 (Orb a sinistra + costellazione + ispettore a destra + prompt)
  · pin/746471707034855082 (Palette Slate & Burnt Orange: #1A2730, #45586C, #B0CEE2, #E95D2C)
*/

interface BranchNode {
  id: string;
  num: string;
  label: string;
  nasPath: string;
  kpiLabel: string;
  kpiValue: string;
  subValue: string;
  subs: Array<{ label: string; meta: string }>;
  cy: number;
}

const BRANCHES: BranchNode[] = [
  {
    id: "soldi",
    num: "01",
    label: "Soldi",
    nasPath: "/NAS/Amministrazione_Finanza/",
    kpiLabel: "Rimborsi KM 2026",
    kpiValue: "9.098,45 €",
    subValue: "117 tratte · + 723,40 € pedaggi",
    subs: [
      { label: "Liquidità consolidata", meta: "73.540,00 €" },
      { label: "Scadenze F24", meta: "2 in arrivo (16/12)" },
      { label: "Costi fissi", meta: "Contratti ricorrenti" },
      { label: "Rimborsi chilometrici", meta: "0,608755 €/km · Foto Telegram" },
    ],
    cy: 72,
  },
  {
    id: "ufficio",
    num: "02",
    label: "Ufficio",
    nasPath: "/NAS/Ufficio_Collaboratori/",
    kpiLabel: "Postazioni attive",
    kpiValue: "5 / 7",
    subValue: "9 tutor attivi su 11",
    subs: [
      { label: "Postazioni & Aule", meta: "78% occupazione settimana" },
      { label: "Collaboratori & CRM", meta: "Rubrica e contatti studio" },
    ],
    cy: 158,
  },
  {
    id: "riunioni",
    num: "03",
    label: "Riunioni",
    nasPath: "/NAS/Archivio_Video_Zoom/",
    kpiLabel: "Video catalogati",
    kpiValue: "2.146",
    subValue: "3,84 / 8 TB · Whisper + FTS5",
    subs: [
      { label: "Riunioni di oggi", meta: "4 sessioni programmate" },
      { label: "Note di sala", meta: "Decisioni & azioni" },
      { label: "Archivio video", meta: "Ricerca al minuto" },
    ],
    cy: 244,
  },
  {
    id: "progetti",
    num: "04",
    label: "Progetti",
    nasPath: "/NAS/Progetti_Braggio/",
    kpiLabel: "Iniziative attive",
    kpiValue: "3",
    subValue: "Monitor Braggio 2.0 in corso",
    subs: [
      { label: "Monitor Braggio 2.0", meta: "Avanzamento sprint" },
      { label: "Inbox AI NAS", meta: "11 file in coda" },
    ],
    cy: 330,
  },
];

export default function V7CostellazionePage() {
  const [selectedId, setSelectedId] = useState<string>("soldi");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  const activeBranch = BRANCHES.find((b) => b.id === selectedId) ?? BRANCHES[0];
  const isMobile = viewport === "mobile";

  const handleAsk = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setPrompt("");
    if (/telegram|foto|pedaggio/i.test(q)) {
      setReply("Estratta tratta Rimini → Bologna (119 km + 15 int. = 81,57 € + 8,90 € pedaggio). Pronto per archiviazione in /NAS/Genio_SRL/Trasferte_2026/.");
      setSelectedId("soldi");
    } else if (/km|rimborso|trasfert/i.test(q)) {
      setReply("Rimborsi KM 2026: 9.098,45 € su 14.946 km (117 tratte) + 723,40 € pedaggi = 9.888,15 € totali.");
      setSelectedId("soldi");
    } else if (/video|zoom|holding/i.test(q)) {
      setReply("Archivio Video: 2.146 clip catalogate (3,84 TB su NAS). Pronta ricerca al minuto.");
      setSelectedId("riunioni");
    } else {
      setReply(`Richiesta ricevuta: "${q}". Instradamento pronto verso ${activeBranch.nasPath}`);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#111A21] text-[#E5EEF4]">
      {/* TopBar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#45586C]/35 bg-[#16212A] px-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E95D2C] shadow-[0_0_12px_#E95D2C]" />
          <span className="text-[14px] font-semibold tracking-tight">JARVIS</span>
          <span className="hidden rounded-full border border-[#45586C]/50 bg-[#1A2730] px-2.5 py-0.5 text-[11px] text-[#B0CEE2] sm:inline">
            Costellazione
          </span>
        </div>

        <div className="flex items-center rounded-full border border-[#45586C]/50 bg-[#1A2730] p-0.5">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
              !isMobile ? "bg-[#E95D2C] text-white" : "text-[#B0CEE2]/70 hover:text-white",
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
              isMobile ? "bg-[#E95D2C] text-white" : "text-[#B0CEE2]/70 hover:text-white",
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
            "flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#45586C]/40 bg-[#1A2730] transition-all duration-300",
            isMobile ? "max-h-[760px] max-w-[390px] rounded-[30px] border-[5px] border-[#45586C]" : "max-w-[1120px]",
          )}
        >
          <div
            className={cn(
              "grid min-h-0 flex-1 gap-4 p-4 sm:p-6",
              isMobile ? "grid-cols-1 overflow-y-auto" : "grid-cols-1 md:grid-cols-12",
            )}
          >
            {/* Sinistra: Orb + Costellazione SVG */}
            <div
              className={cn(
                "relative flex items-center justify-center rounded-2xl border border-[#45586C]/30 bg-[#131D25] p-3",
                isMobile ? "min-h-[250px]" : "md:col-span-6",
              )}
            >
              <svg viewBox="0 0 420 400" className="h-full max-h-[360px] w-full select-none">
                <defs>
                  <radialGradient id="v7Orb" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#E95D2C" stopOpacity="0.9" />
                    <stop offset="55%" stopColor="#A63E1B" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#131D25" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Curve Bezier verso i 4 nodi */}
                {BRANCHES.map((b) => {
                  const active = b.id === selectedId;
                  return (
                    <path
                      key={b.id}
                      d={`M 96 200 C 180 200, 200 ${b.cy}, 268 ${b.cy}`}
                      fill="none"
                      stroke={active ? "#E95D2C" : "#45586C"}
                      strokeWidth={active ? 2.4 : 1.2}
                      strokeOpacity={active ? 1 : 0.45}
                    />
                  );
                })}

                {/* Orb sinistro */}
                <circle cx="96" cy="200" r="64" fill="url(#v7Orb)" />
                <circle cx="96" cy="200" r="34" fill="#1A2730" stroke="#B0CEE2" strokeOpacity="0.5" strokeWidth="1.5" />
                <circle cx="96" cy="200" r="10" fill="#E95D2C" />
                <text x="96" y="252" textAnchor="middle" className="fill-[#B0CEE2] text-[10px] font-semibold uppercase tracking-widest">
                  JARVIS CORE
                </text>

                {/* Nodi cliccabili */}
                {BRANCHES.map((b) => {
                  const active = b.id === selectedId;
                  return (
                    <g
                      key={b.id}
                      onClick={() => setSelectedId(b.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x="268"
                        y={b.cy - 20}
                        width="134"
                        height="40"
                        rx="12"
                        fill={active ? "#223340" : "#16212A"}
                        stroke={active ? "#E95D2C" : "#45586C"}
                        strokeWidth={active ? 1.8 : 1}
                      />
                      <text x="282" y={b.cy + 4} className="jv-num fill-[#B0CEE2] text-[11px] font-semibold">
                        {b.num}
                      </text>
                      <text x="306" y={b.cy + 4} className="fill-white text-[12.5px] font-semibold">
                        {b.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Destra: Ispettore singolo del ramo */}
            <div
              className={cn(
                "flex flex-col justify-between rounded-2xl border border-[#45586C]/30 bg-[#131D25] p-5",
                isMobile ? "" : "md:col-span-6",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="jv-num text-[11px] font-semibold uppercase tracking-wider text-[#E95D2C]">
                    {activeBranch.num} · {activeBranch.label}
                  </span>
                  <code className="jv-num rounded bg-[#1A2730] px-2 py-0.5 text-[10.5px] text-[#B0CEE2]">
                    {activeBranch.nasPath}
                  </code>
                </div>

                <div className="mt-4 rounded-xl border border-[#45586C]/35 bg-[#1A2730] p-4">
                  <p className="text-[11px] text-[#B0CEE2]/80">{activeBranch.kpiLabel}</p>
                  <p className="jv-num mt-1 text-[26px] font-bold text-white">
                    {activeBranch.kpiValue}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#B0CEE2]/70">{activeBranch.subValue}</p>
                </div>

                <div className="mt-4 space-y-2">
                  {activeBranch.subs.map((s) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between rounded-xl border border-[#45586C]/25 bg-[#1A2730]/70 px-3.5 py-2.5 text-[12.5px]"
                    >
                      <span className="flex items-center gap-2 font-medium text-white">
                        <FolderOpen className="h-3.5 w-3.5 text-[#E95D2C]" />
                        {s.label}
                      </span>
                      <span className="text-[11px] text-[#B0CEE2]/75">{s.meta}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Risposta inline + Barra prompt unica in basso */}
          <div className="border-t border-[#45586C]/35 bg-[#16212A] px-4 py-3 sm:px-6">
            {reply && (
              <div className="mb-2.5 rounded-xl border border-[#E95D2C]/40 bg-[#1A2730] px-3.5 py-2 text-[12.5px] text-[#E5EEF4]">
                {reply}
              </div>
            )}

            <div className="mb-2 flex flex-wrap gap-1.5">
              {["telegram_pedaggio.jpg", "Rimborsi KM 2026", "Archivio Video"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAsk(chip)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#45586C]/50 bg-[#1A2730] px-2.5 py-0.5 text-[11px] text-[#B0CEE2] hover:border-[#E95D2C]"
                >
                  <span>{chip}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk(prompt);
              }}
              className="flex items-center gap-2 rounded-xl border border-[#45586C]/50 bg-[#111A21] px-3 py-1.5"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Chiedi a JARVIS o invia un file sul NAS…"
                className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-[#B0CEE2]/45"
              />
              <button
                type="submit"
                aria-label="Invia"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E95D2C] text-white"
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
