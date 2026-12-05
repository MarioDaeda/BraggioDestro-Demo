"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Check,
  CheckCircle2,
  FolderOpen,
  Monitor,
  SendHorizontal,
  Smartphone,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  ── V11 · Cabina Lineare (Zero-Rumore · Alta Leggibilità) ───────────────
  · Barra tab lineare in testa (00 Core · 01 Soldi · 02 Ufficio · 03 Riunioni · 04 Progetti)
  · Contenitore unico centrato (max-w-[820px] Desktop / 390px Telefono)
  · Zero box-dentro-box, divisori hairline 1px, arancio #E85D24 solo su Approva e Invia
  · Composer unificato in basso con toolbar interna
*/

interface BranchNode {
  num: string;
  id: string;
  label: string;
  nas: string;
  subs: Array<{ label: string; value: string; path: string }>;
}

const BRANCHES: BranchNode[] = [
  {
    num: "01",
    id: "soldi",
    label: "Soldi",
    nas: "/NAS/Amministrazione_Finanza/",
    subs: [
      { label: "Rimborsi chilometrici 2026", value: "9.098,45 €", path: "/NAS/Genio_SRL/Trasferte_2026/" },
      { label: "Scadenze F24 (16/12)", value: "8.240,00 €", path: "/NAS/Genio_SRL/F24_Adempimenti/" },
      { label: "Liquidità consolidata", value: "73.540,00 €", path: "/NAS/Amministrazione/Estratti/" },
      { label: "Costi fissi ricorrenti", value: "Attivi", path: "/NAS/Amministrazione/Contratti/" },
    ],
  },
  {
    num: "02",
    id: "ufficio",
    label: "Ufficio",
    nas: "/NAS/Ufficio_Collaboratori/",
    subs: [
      { label: "Postazioni studio", value: "5 / 7 attive", path: "/NAS/Ufficio/Postazioni/" },
      { label: "Collaboratori & CRM", value: "9 tutor", path: "/NAS/Ufficio/Collaboratori/" },
    ],
  },
  {
    num: "03",
    id: "riunioni",
    label: "Riunioni",
    nas: "/NAS/Archivio_Video_Zoom/",
    subs: [
      { label: "Archivio video AI", value: "2.146 clip", path: "/NAS/Archivio_Video_Zoom/Catalogo/" },
      { label: "Riunioni di oggi", value: "4 sessioni", path: "/NAS/Archivio_Video_Zoom/Agenda/" },
      { label: "Note di sala", value: "Aggiornate", path: "/NAS/Archivio_Video_Zoom/Note/" },
    ],
  },
  {
    num: "04",
    id: "progetti",
    label: "Progetti",
    nas: "/NAS/Progetti_Braggio/",
    subs: [
      { label: "Monitor Braggio 2.0", value: "In corso", path: "/NAS/Progetti_Braggio/Monitor_2.0/" },
    ],
  },
];

interface PendingAction {
  id: string;
  title: string;
  amount: string;
  nasPath: string;
}

const INITIAL_PENDING: PendingAction[] = [
  {
    id: "H1",
    title: "Ricevuta Telegram A14 · Rimini → Bologna",
    amount: "90,47 €",
    nasPath: "/NAS/Genio_SRL/Trasferte_2026/",
  },
  {
    id: "H2",
    title: "Delega F24 dicembre · Genio S.r.l.",
    amount: "8.240,00 €",
    nasPath: "/NAS/Genio_SRL/F24_Adempimenti/",
  },
];

export default function V11IbridoJarvisPage() {
  const [selectedId, setSelectedId] = useState<string>("jarvis");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [automated, setAutomated] = useState(77);
  const [pending, setPending] = useState<PendingAction[]>(INITIAL_PENDING);
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  const activeBranch = BRANCHES.find((b) => b.id === selectedId) ?? null;
  const isMobile = viewport === "mobile";

  const approve = (item: PendingAction) => {
    setPending((p) => p.filter((x) => x.id !== item.id));
    setAutomated((c) => c + 1);
    setReply(`Archiviato "${item.title}" in ${item.nasPath}`);
  };

  const dismiss = (id: string) => {
    setPending((p) => p.filter((x) => x.id !== id));
  };

  const handlePrompt = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setPrompt("");
    setSelectedId("jarvis");
    if (/telegram|pedaggio/i.test(q)) {
      setReply("Ricevuta Telegram estratta (119 km + 15 int. = 90,47 €). Pronto per conferma sopra.");
    } else if (/km|rimborso/i.test(q)) {
      setReply("Rimborsi KM 2026: 9.098,45 € su 14.946 km (117 tratte) + 723,40 € pedaggi.");
    } else {
      setReply(`JARVIS: "${q}" pronto per instradamento NAS.`);
    }
  };

  const tabs = [
    { id: "jarvis", num: "00", label: "Core", badge: pending.length > 0 ? pending.length : null },
    ...BRANCHES.map((b) => ({ id: b.id, num: b.num, label: b.label, badge: null })),
  ];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0E0D0D] text-[#F2EFE9]">
      {/* TopBar neutra */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#141212] px-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#E85D24]" />
          <span className="text-[14px] font-semibold tracking-tight">JARVIS</span>
          <span className="hidden text-[12px] text-stone-400 sm:inline">
            · Cabina Lineare
          </span>
        </div>

        <div className="flex rounded-lg border border-white/10 bg-[#0E0D0D] p-0.5">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors",
              !isMobile ? "bg-white/12 text-white" : "text-stone-400 hover:text-white",
            )}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors",
              isMobile ? "bg-white/12 text-white" : "text-stone-400 hover:text-white",
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Telefono</span>
          </button>
        </div>
      </header>

      {/* Workspace centrato */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-5">
        <div
          className={cn(
            "flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141212] transition-all duration-300",
            isMobile
              ? "max-h-[760px] max-w-[390px] rounded-[30px] border-[5px] border-white/20"
              : "max-w-[820px]",
          )}
        >
          {/* Barra Tab Lineare in testa */}
          <nav
            aria-label="Sezioni JARVIS"
            className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#111010] px-4 pt-2 sm:px-6"
          >
            {tabs.map((t) => {
              const active = selectedId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    "relative inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors",
                    active
                      ? "border-[#E85D24] text-white"
                      : "border-transparent text-stone-400 hover:text-stone-200",
                  )}
                >
                  <span className="jv-num text-[11px] text-stone-500">{t.num}</span>
                  <span>{t.label}</span>
                  {t.badge !== null && (
                    <span className="jv-num rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-stone-200">
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Contenuto centrale (superficie unica con divisori hairline) */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
            {!activeBranch ? (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      00 · Cabina Agentica
                    </p>
                    <h1 className="mt-0.5 text-[20px] font-semibold text-white">
                      Da confermare ({pending.length})
                    </h1>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[12.5px] text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="jv-num font-semibold">{automated}</span>
                    <span className="text-stone-400">archiviate su NAS</span>
                  </div>
                </div>

                <div className="divide-y divide-white/10">
                  {pending.length === 0 ? (
                    <p className="py-8 text-[13.5px] text-stone-400">
                      Nessuna azione in attesa. Tutto archiviato su NAS.
                    </p>
                  ) : (
                    pending.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-[14px] font-medium text-white">
                            {item.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-[12px]">
                            <span className="jv-num font-semibold text-stone-200">
                              {item.amount}
                            </span>
                            <span className="text-stone-600">·</span>
                            <code className="jv-num text-stone-400">{item.nasPath}</code>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => dismiss(item.id)}
                            aria-label="Ignora"
                            className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[12px] font-medium text-stone-400 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Ignora</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => approve(item)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#E85D24] px-3.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Approva</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      {activeBranch.num} · {activeBranch.label}
                    </p>
                    <h2 className="mt-0.5 text-[20px] font-semibold text-white">
                      Sottosezioni
                    </h2>
                  </div>
                  <code className="jv-num text-[12px] text-stone-400">
                    {activeBranch.nas}
                  </code>
                </div>

                <div className="divide-y divide-white/10">
                  {activeBranch.subs.map((sub) => (
                    <div
                      key={sub.label}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="flex items-center gap-2 text-[14px] font-medium text-white">
                          <FolderOpen className="h-4 w-4 text-stone-400" />
                          <span>{sub.label}</span>
                        </p>
                        <code className="jv-num block pl-6 text-[12px] text-stone-400">
                          {sub.path}
                        </code>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="jv-num text-[14px] font-semibold text-white">
                          {sub.value}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-stone-500" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Composer unificato in basso */}
          <div className="border-t border-white/10 bg-[#111010] px-5 py-3.5 sm:px-7">
            {reply && (
              <p className="mb-2.5 text-[12.5px] text-stone-300">
                <span className="mr-1.5 font-semibold text-[#E85D24]">JARVIS:</span>
                {reply}
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePrompt(prompt);
              }}
              className="rounded-xl border border-white/15 bg-[#181615] p-2 transition-colors focus-within:border-white/30"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Chiedi un dato o invia un documento da archiviare sul NAS…"
                className="h-9 w-full bg-transparent px-2 text-[13.5px] text-white outline-none placeholder:text-stone-500"
              />

              <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePrompt("telegram_pedaggio.jpg")}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] text-stone-400 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Allega Telegram A14</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrompt("Quanto ho maturato di rimborso km?")}
                    className="rounded-md px-2 py-1 text-[11.5px] text-stone-400 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    Chiedi Rimborsi KM
                  </button>
                </div>

                <button
                  type="submit"
                  aria-label="Invia"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#E85D24] px-3 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <span>Invia</span>
                  <SendHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
