"use client";

import { useState } from "react";
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Monitor,
  SendHorizontal,
  Smartphone,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  ── V9 · Cortex Command Flow (Schermata iniziale snella) ───────────────
  Ispirata a pin/746471707034855031 / pin/746471707034855082 / pin/746471707034896825:
  Ingressi (Telegram, Zoom, PDF) → Nucleo JARVIS → Automatizzate NAS vs Da confermare
*/

interface PendingItem {
  id: string;
  title: string;
  nasPath: string;
  detail: string;
}

const INITIAL_PENDING: PendingItem[] = [
  {
    id: "P-1",
    title: "Ricevuta Telegram A14 (Rimini → Bologna)",
    nasPath: "/NAS/Genio_SRL/Trasferte_2026/",
    detail: "119 km + 15 int. = 81,57 € + 8,90 €",
  },
  {
    id: "P-2",
    title: "Bozza F24 IVA + contributi (16/12)",
    nasPath: "/NAS/Genio_SRL/F24_Adempimenti/",
    detail: "8.240,00 € · Da firmare",
  },
  {
    id: "P-3",
    title: "Nota spese novembre Genio → Titolare",
    nasPath: "/NAS/Genio_SRL/Note_Spese_OCR/",
    detail: "486,30 € · 9 righe",
  },
];

export default function V9CortexCommandPage() {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [automatedCount, setAutomatedCount] = useState(77);
  const [pending, setPending] = useState<PendingItem[]>(INITIAL_PENDING);
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  const isMobile = viewport === "mobile";

  const approveItem = (item: PendingItem) => {
    setPending((prev) => prev.filter((p) => p.id !== item.id));
    setAutomatedCount((c) => c + 1);
    setReply(`Approvato e archiviato in ${item.nasPath}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setReply(`Comando "${prompt.trim()}" accodato nella pipeline JARVIS.`);
    setPrompt("");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#05070A] text-[#F1F5F9]">
      {/* TopBar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#0A0E14] px-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00E5C3] shadow-[0_0_12px_#00E5C3]" />
          <span className="text-[14px] font-semibold">JARVIS</span>
          <span className="hidden rounded-full border border-[#00E5C3]/30 bg-[#00E5C3]/10 px-2.5 py-0.5 text-[11px] text-[#00E5C3] sm:inline">
            Cortex Pipeline
          </span>
        </div>

        <div className="flex items-center rounded-full border border-white/15 bg-[#05070A] p-0.5">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
              !isMobile ? "bg-[#00E5C3] text-[#05070A]" : "text-slate-400 hover:text-white",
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
              isMobile ? "bg-[#00E5C3] text-[#05070A]" : "text-slate-400 hover:text-white",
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
            "flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0A0F17] transition-all duration-300",
            isMobile ? "max-h-[760px] max-w-[390px] rounded-[30px] border-[5px] border-white/20" : "max-w-[1140px]",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#00E5C3]">
                Buongiorno · Flusso Operativo
              </p>
              <h1 className="text-[19px] font-semibold text-white">
                Smistamento Automatico vs Conferma Manuale
              </h1>
            </div>
            <div className="jv-num rounded-full border border-white/10 bg-[#05070A] px-3 py-1 text-[11.5px] text-slate-300">
              {automatedCount} automatizzate · {pending.length} da confermare
            </div>
          </div>

          {/* Pipeline centrale */}
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
            <div className={cn("grid items-center gap-4", isMobile ? "grid-cols-1" : "grid-cols-1 md:grid-cols-12")}>
              {/* Colonna Ingressi */}
              <div className={cn("space-y-2.5", !isMobile && "md:col-span-3")}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Sorgenti in ingresso
                </p>
                {[
                  { icon: Camera, label: "Telegram Foto", val: "117 tratte 2026" },
                  { icon: Video, label: "Zoom Video", val: "2.146 catalogati" },
                  { icon: FileText, label: "PDF / F24", val: "14 documenti" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#05070A] px-3 py-2.5"
                  >
                    <s.icon className="h-4 w-4 text-[#00E5C3]" />
                    <div>
                      <p className="text-[12.5px] font-semibold">{s.label}</p>
                      <p className="jv-num text-[11px] text-slate-400">{s.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Nucleo centrale */}
              <div className={cn("flex flex-col items-center justify-center py-2", !isMobile && "md:col-span-4")}>
                <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-[#00E5C3]/70 bg-[#05070A] shadow-[0_0_40px_rgba(0,229,195,0.14)]">
                  <div className="absolute inset-2 rounded-full border border-dashed border-[#00E5C3]/35" />
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#00E5C3]">
                    JARVIS CORE
                  </span>
                  <span className="jv-num mt-1 text-[26px] font-bold text-white">
                    {automatedCount + pending.length}
                  </span>
                  <span className="text-[11px] text-slate-400">flussi elaborati</span>
                </div>
              </div>

              {/* Colonna Uscite: Automatizzate vs Da confermare */}
              <div className={cn("space-y-3", !isMobile && "md:col-span-5")}>
                <div className="flex items-center justify-between rounded-xl border border-[#00E5C3]/35 bg-[#00E5C3]/10 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#00E5C3]" />
                    <span className="text-[12.5px] font-semibold text-white">
                      Automatizzate → NAS
                    </span>
                  </div>
                  <span className="jv-num text-[16px] font-bold text-[#00E5C3]">
                    {automatedCount}
                  </span>
                </div>

                <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[12px] font-semibold text-amber-400">
                      <Clock className="h-3.5 w-3.5" />
                      Da confermare ({pending.length})
                    </span>
                  </div>

                  <div className="space-y-2">
                    {pending.length === 0 ? (
                      <p className="text-[12px] text-slate-400">
                        Tutto confermato e archiviato su NAS.
                      </p>
                    ) : (
                      pending.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#05070A] px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-medium text-white">
                              {item.title}
                            </p>
                            <p className="jv-num truncate text-[10.5px] text-slate-400">
                              {item.detail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => approveItem(item)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#00E5C3] px-2.5 py-1 text-[11px] font-semibold text-[#05070A] hover:opacity-90"
                          >
                            <Check className="h-3 w-3" />
                            <span>Approva</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Mini-KPI in basso */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { label: "Rimborsi KM 2026", val: "9.098,45 €" },
                { label: "Storage NAS", val: "3,84 / 8 TB" },
                { label: "F24 scad. 16/12", val: "8.240,00 €" },
              ].map((k) => (
                <div
                  key={k.label}
                  className="rounded-xl border border-white/10 bg-[#05070A] px-3.5 py-2.5"
                >
                  <p className="text-[10.5px] text-slate-400">{k.label}</p>
                  <p className="jv-num mt-0.5 text-[15px] font-bold text-white">{k.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Barra prompt */}
          <div className="border-t border-white/10 bg-[#05070A] px-4 py-3">
            {reply && <p className="mb-2 text-[12px] text-[#00E5C3]">{reply}</p>}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#0A0F17] px-3 py-1.5"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Chiedi o lancia un nuovo flusso…"
                className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-slate-500"
              />
              <button
                type="submit"
                aria-label="Invia"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00E5C3] text-[#05070A]"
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
