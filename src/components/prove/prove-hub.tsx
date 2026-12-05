"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  FlaskConical,
  PlusCircle,
  RotateCcw,
  Trophy,
} from "lucide-react";
import {
  DEMO_SCENES,
  EVAL_CRITERIA,
  STATUS_META,
  UI_PROPOSALS,
  type UiProposal,
} from "@/lib/prove/registry";
import { cn } from "@/lib/utils";

const EVAL_STORAGE_KEY = "jarvis-ui-lab-eval-v1";

interface EvalState {
  scores: Record<string, Record<string, number>>; // proposalId -> criterionId -> 1..5
  notes: Record<string, string>;
}

const DEFAULT_EVAL_STATE: EvalState = {
  scores: {},
  notes: {},
};

function computeWeightedScore(
  proposalId: string,
  scores: Record<string, Record<string, number>>,
): { score100: number | null; avg: number | null; answered: number } {
  const pScores = scores[proposalId] ?? {};
  let weightedSum = 0;
  let weightTotal = 0;
  let rawSum = 0;
  let answered = 0;

  for (const c of EVAL_CRITERIA) {
    const val = pScores[c.id];
    if (typeof val === "number" && val >= 1 && val <= 5) {
      weightedSum += val * c.weight;
      weightTotal += 5 * c.weight;
      rawSum += val;
      answered += 1;
    }
  }

  if (answered === 0 || weightTotal === 0) {
    return { score100: null, avg: null, answered: 0 };
  }

  return {
    score100: Math.round((weightedSum / weightTotal) * 100),
    avg: Number((rawSum / answered).toFixed(1)),
    answered,
  };
}

function buildMarkdownReport(evalState: EvalState): string {
  const lines: string[] = [
    "# Report Valutazione Prove UI · Demo 14 Dicembre",
    "",
    `Data generazione: ${new Date().toLocaleString("it-IT")}`,
    "",
    "## Classifica e Punteggi",
    "",
    "| Proposta | Autore | Stato | Criteri valutati | Media (1-5) | Punteggio ponderato |",
    "| :--- | :--- | :--- | :---: | :---: | :---: |",
  ];

  const ranked = UI_PROPOSALS.map((p) => ({
    proposal: p,
    stats: computeWeightedScore(p.id, evalState.scores),
  })).sort((a, b) => (b.stats.score100 ?? -1) - (a.stats.score100 ?? -1));

  for (const { proposal, stats } of ranked) {
    const statusLabel = STATUS_META[proposal.status].label;
    lines.push(
      `| ${proposal.code} · ${proposal.title} | ${proposal.author} | ${statusLabel} | ${stats.answered}/${EVAL_CRITERIA.length} | ${stats.avg ?? "—"} | ${stats.score100 !== null ? `${stats.score100}/100` : "—"} |`,
    );
  }

  lines.push("", "## Dettaglio per Proposta", "");

  for (const { proposal, stats } of ranked) {
    lines.push(`### ${proposal.code} · ${proposal.title} (\`${proposal.href}\`)`);
    lines.push(`- **Autore:** ${proposal.author} · **Stato:** ${STATUS_META[proposal.status].label}`);
    lines.push(`- **Punteggio ponderato:** ${stats.score100 !== null ? `${stats.score100}/100` : "Non valutata"}`);
    const note = evalState.notes[proposal.id]?.trim();
    if (note) {
      lines.push(`- **Note di prova:** ${note}`);
    }
    lines.push("- **Punti di forza:**");
    for (const s of proposal.strengths) {
      lines.push(`  - ${s}`);
    }
    lines.push("- **Rischi / da verificare:**");
    for (const r of proposal.risks) {
      lines.push(`  - ${r}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function ProposalCard({
  proposal,
  stats,
  isLeader,
}: {
  proposal: UiProposal;
  stats: { score100: number | null; avg: number | null; answered: number };
  isLeader: boolean;
}) {
  const status = STATUS_META[proposal.status];
  const cleanHref = proposal.href === "/" ? "/?demo=1" : `${proposal.href}?demo=1`;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="jv-num rounded-md border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2 py-0.5 text-[12px] font-semibold text-[var(--jv-ink)]">
              {proposal.code}
            </span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                status.badgeClass,
              )}
            >
              {status.label}
            </span>
            {isLeader && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                <Trophy className="h-3 w-3" aria-hidden />
                In testa
              </span>
            )}
          </div>

          {stats.score100 !== null && (
            <div className="text-right">
              <span className="jv-num text-[18px] font-semibold text-[var(--jv-cobalt)]">
                {stats.score100}
              </span>
              <span className="text-[11px] text-[var(--jv-text-dim)]">/100</span>
            </div>
          )}
        </div>

        <h2 className="mt-3 text-[17px] font-semibold text-[var(--jv-ink)]">{proposal.title}</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--jv-text-dim)]">
          {proposal.subtitle}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {proposal.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2 py-0.5 text-[11px] text-[var(--jv-text-dim)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[var(--jv-text-faint)]">Scene demo:</span>
          {proposal.demoScenes.map((scene) => (
            <span
              key={scene}
              className="rounded bg-[color-mix(in_oklab,var(--jv-cobalt)_8%,transparent)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--jv-cobalt)]"
            >
              {DEMO_SCENES[scene].short}
            </span>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--jv-border)] pt-3 sm:grid-cols-2">
          <div>
            <p className="jv-label">Punti di forza</p>
            <ul className="mt-1.5 space-y-1 text-[12px] text-[var(--jv-text-dim)]">
              {proposal.strengths.map((s) => (
                <li key={s} className="leading-snug">
                  · {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="jv-label">Rischi / Da verificare</p>
            <ul className="mt-1.5 space-y-1 text-[12px] text-[var(--jv-text-dim)]">
              {proposal.risks.map((r) => (
                <li key={r} className="leading-snug">
                  · {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--jv-border)] pt-3">
        <span className="text-[11.5px] text-[var(--jv-text-faint)]">
          Autore: <strong className="font-medium text-[var(--jv-text-dim)]">{proposal.author}</strong> ·{" "}
          {proposal.createdAt}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={cleanHref}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden />
            <span>Apri pulita</span>
          </Link>
          <Link
            href={proposal.href}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--jv-cobalt)] px-3 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>Apri prova</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProveHub() {
  const [evalState, setEvalState] = useState<EvalState>(DEFAULT_EVAL_STATE);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(EVAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as EvalState;
        if (parsed && typeof parsed === "object") {
          setEvalState({
            scores: parsed.scores ?? {},
            notes: parsed.notes ?? {},
          });
        }
      }
    } catch {
      // ignora errori localStorage
    }
  }, []);

  const persist = (next: EvalState) => {
    setEvalState(next);
    try {
      window.localStorage.setItem(EVAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignora
    }
  };

  const setScore = (proposalId: string, criterionId: string, value: number) => {
    const prevProposal = evalState.scores[proposalId] ?? {};
    const toggled = prevProposal[criterionId] === value ? 0 : value;
    const nextProposal = { ...prevProposal };
    if (toggled === 0) {
      delete nextProposal[criterionId];
    } else {
      nextProposal[criterionId] = toggled;
    }
    persist({
      ...evalState,
      scores: {
        ...evalState.scores,
        [proposalId]: nextProposal,
      },
    });
  };

  const setNote = (proposalId: string, value: string) => {
    persist({
      ...evalState,
      notes: {
        ...evalState.notes,
        [proposalId]: value,
      },
    });
  };

  const resetAll = () => {
    persist(DEFAULT_EVAL_STATE);
  };

  const copyReport = async () => {
    const md = buildMarkdownReport(evalState);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback: nessuna eccezione bloccante
    }
  };

  const statsByProposal = useMemo(() => {
    const map: Record<string, ReturnType<typeof computeWeightedScore>> = {};
    for (const p of UI_PROPOSALS) {
      map[p.id] = computeWeightedScore(p.id, evalState.scores);
    }
    return map;
  }, [evalState.scores]);

  const leaderId = useMemo(() => {
    let bestId: string | null = null;
    let bestScore = -1;
    for (const p of UI_PROPOSALS) {
      const s = statsByProposal[p.id]?.score100;
      if (typeof s === "number" && s > bestScore) {
        bestScore = s;
        bestId = p.id;
      }
    }
    return bestId;
  }, [statsByProposal]);

  return (
    <div className="min-h-screen bg-[var(--jv-bg)] text-[var(--jv-ink)]">
      <div className="jv-stripe" style={{ ["--u" as string]: "0.3px" }} aria-hidden />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-7 md:px-6">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--jv-border)] pb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1 text-[11.5px] font-medium text-[var(--jv-cobalt)]">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden />
              <span>BraggioDestro-UI · Laboratorio Prove Interfaccia</span>
            </div>
            <h1 className="mt-2.5 text-[24px] font-semibold tracking-tight text-[var(--jv-ink)]">
              Prove Interfaccia per la Demo del 14 Dicembre
            </h1>
            <p className="mt-1 max-w-[66ch] text-[13.5px] text-[var(--jv-text-dim)]">
              Confronto rapido tra proposte di layout sugli stessi dati mock SRS (`src/lib/jarvis/data.ts`).
              Usa <kbd className="jv-num rounded border border-[var(--jv-border)] bg-[var(--jv-surface)] px-1.5 py-0.5 text-[11px]">Alt+P</kbd>{" "}
              per cambiare variante al volo o aggiungi <code className="jv-num text-[12px]">?demo=1</code> per nascondere il selettore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-2 text-[12.5px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
            >
              Torna alla Baseline (V1)
            </Link>
            <button
              type="button"
              onClick={copyReport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--jv-cobalt)] px-3.5 py-2 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden />
                  <span>Report copiato!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                  <span>Copia Report Markdown</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Sezione 1: Catalogo Proposte */}
        <section aria-labelledby="catalog-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 id="catalog-heading" className="text-[16px] font-semibold text-[var(--jv-ink)]">
              1. Proposte attive ({UI_PROPOSALS.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {UI_PROPOSALS.map((p) => (
              <ProposalCard
                key={p.id}
                proposal={p}
                stats={statsByProposal[p.id]}
                isLeader={leaderId === p.id}
              />
            ))}
          </div>
        </section>

        {/* Sezione 2: Griglia di Valutazione */}
        <section
          aria-labelledby="eval-heading"
          className="rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jv-border)] pb-4">
            <div>
              <h2 id="eval-heading" className="text-[16px] font-semibold text-[var(--jv-ink)]">
                2. Griglia di Valutazione Comparativa (1–5)
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[var(--jv-text-dim)]">
                I voti e le note restano salvati nel browser (`localStorage`) e vengono inclusi nel Report Markdown.
              </p>
            </div>

            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] transition-colors hover:text-[var(--jv-ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              <span>Reset valutazioni</span>
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--jv-border)] text-[12px] text-[var(--jv-text-dim)]">
                  <th className="py-2.5 pr-4 font-semibold">Criterio Demo 14/12</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Peso</th>
                  {UI_PROPOSALS.map((p) => (
                    <th key={p.id} className="px-3 py-2.5 font-semibold text-[var(--jv-ink)]">
                      {p.code} · {p.author}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jv-border)]">
                {EVAL_CRITERIA.map((c) => (
                  <tr key={c.id} className="align-top">
                    <td className="py-3 pr-4">
                      <p className="text-[13px] font-medium text-[var(--jv-ink)]">{c.label}</p>
                      <p className="mt-0.5 text-[11.5px] text-[var(--jv-text-dim)]">{c.description}</p>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="jv-num rounded bg-[var(--jv-inset)] px-2 py-0.5 text-[11px] font-semibold text-[var(--jv-text-dim)]">
                        ×{c.weight}
                      </span>
                    </td>
                    {UI_PROPOSALS.map((p) => {
                      const val = evalState.scores[p.id]?.[c.id] ?? 0;
                      return (
                        <td key={p.id} className="px-3 py-3">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setScore(p.id, c.id, n)}
                                aria-label={`Voto ${n} per ${p.code} su ${c.label}`}
                                className={cn(
                                  "jv-num h-7 w-7 rounded-md border text-[12px] font-medium transition-colors",
                                  val === n
                                    ? "border-[var(--jv-cobalt)] bg-[var(--jv-cobalt)] text-white"
                                    : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-ink)]",
                                )}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Riga totali */}
                <tr className="bg-[var(--jv-inset)]/60">
                  <td className="py-3 pr-4 text-[13px] font-semibold text-[var(--jv-ink)]">
                    Punteggio ponderato totale
                  </td>
                  <td className="px-3 py-3 text-center text-[11.5px] text-[var(--jv-text-dim)]">
                    /100
                  </td>
                  {UI_PROPOSALS.map((p) => {
                    const stats = statsByProposal[p.id];
                    return (
                      <td key={p.id} className="px-3 py-3">
                        <span className="jv-num text-[16px] font-semibold text-[var(--jv-cobalt)]">
                          {stats.score100 !== null ? `${stats.score100}/100` : "—"}
                        </span>
                        {stats.avg !== null && (
                          <span className="ml-2 text-[11.5px] text-[var(--jv-text-dim)]">
                            (media {stats.avg})
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Note libere per proposta */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[var(--jv-border)] pt-4 md:grid-cols-2">
            {UI_PROPOSALS.map((p) => (
              <label key={p.id} className="flex flex-col gap-1.5">
                <span className="text-[12.5px] font-medium text-[var(--jv-ink)]">
                  Note di prova · {p.code} ({p.title})
                </span>
                <textarea
                  rows={2}
                  value={evalState.notes[p.id] ?? ""}
                  onChange={(e) => setNote(p.id, e.target.value)}
                  placeholder="Annota impressioni, bug visivi, reazioni del team o adattamenti per il 14/12…"
                  className="w-full rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2 text-[12.5px] text-[var(--jv-ink)] outline-none transition-colors focus:border-[var(--jv-cobalt)]"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Sezione 3: Come aggiungere una nuova proposta */}
        <section className="rounded-2xl border border-dashed border-[var(--jv-border)] bg-[var(--jv-surface)]/70 p-5">
          <div className="flex items-start gap-3">
            <PlusCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--jv-cobalt)]" aria-hidden />
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--jv-ink)]">
                3. Come aggiungere una nuova proposta di TurboLumaca (2 file)
              </h2>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-[12.5px] text-[var(--jv-text-dim)]">
                <li>
                  Crea la pagina della variante in{" "}
                  <code className="jv-num rounded bg-[var(--jv-inset)] px-1.5 py-0.5 text-[11.5px] text-[var(--jv-ink)]">
                    src/app/prove/&lt;slug&gt;/page.tsx
                  </code>{" "}
                  riusando i dati in <code className="jv-num">src/lib/jarvis/data.ts</code> e i widget in{" "}
                  <code className="jv-num">src/components/jarvis/</code>.
                </li>
                <li>
                  Aggiungi la scheda descrittiva a{" "}
                  <code className="jv-num rounded bg-[var(--jv-inset)] px-1.5 py-0.5 text-[11.5px] text-[var(--jv-ink)]">
                    UI_PROPOSALS
                  </code>{" "}
                  in <code className="jv-num">src/lib/prove/registry.ts</code>: apparirà subito in questo Hub e nello switcher <code className="jv-num">Alt+P</code>.
                </li>
              </ol>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
