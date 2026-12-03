"use client";

import { motion } from "motion/react";
import { Database, FileVideo, UploadCloud, Youtube } from "lucide-react";
import { VIDEO_PIPELINE, type VideoJob } from "@/lib/jarvis/data";
import { fmtNum, fmtPct } from "@/lib/jarvis/format";

const STAGE_META: Record<VideoJob["stage"], { label: string; color: string }> = {
  trascrizione: { label: "Trascrizione locale", color: "#E95D2C" },
  catalogazione: { label: "Catalogazione AI", color: "#B0CEE2" },
  coda: { label: "In coda", color: "#45586C" },
  pronto: { label: "Pronto", color: "#B0CEE2" },
};

function StorageBar({ used, total }: { used: number; total: number }) {
  const pct = Math.round((used / total) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="jv-label flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5" aria-hidden /> NAS · Registrazioni Zoom
        </p>
        <p className="jv-num text-[12px] text-[#B0CEE2]">
          {used.toLocaleString("it-IT", { minimumFractionDigits: 2 })} / {total} TB
        </p>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--jv-steel)_30%,transparent)]"
        role="img"
        aria-label={`Archivio al ${pct}% della capacità`}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#45586C] via-[#B0CEE2] to-[#E95D2C]"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

function JobRow({ job, index }: { job: VideoJob; index: number }) {
  const meta = STAGE_META[job.stage];
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 + index * 0.1, duration: 0.4 }}
      className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2"
    >
      <FileVideo className="h-4 w-4 shrink-0 text-[var(--jv-text-faint)]" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12.5px] font-medium text-[#B0CEE2]">{job.title}</p>
        <p className="jv-label mt-0.5 truncate">{job.meta}</p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--jv-steel)_30%,transparent)]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: meta.color }}
            initial={{ width: 0 }}
            animate={{ width: `${job.progress}%` }}
            transition={{ duration: 1, delay: 0.55 + index * 0.1, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
      <span
        className="jv-num shrink-0 text-[11px]"
        style={{ color: meta.color }}
      >
        {job.stage === "coda" ? "—" : fmtPct(job.progress)}
      </span>
      <span
        className="shrink-0 rounded-full px-2 py-1 text-[10.5px] font-semibold"
        style={{ background: "color-mix(in oklab, " + meta.color + " 14%, transparent)", color: meta.color }}
      >
        {meta.label}
      </span>
    </motion.li>
  );
}

export function VideoWidget() {
  const vp = VIDEO_PIPELINE;
  const catalogPct = Math.round((vp.catalogati / vp.totaleVideo) * 100);

  return (
    <section
      aria-label="Pipeline video: archivio NAS, trascrizioni e pubblicazioni YouTube"
      className="jv-panel jv-corners p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <UploadCloud className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Pipeline video · NAS locale
        </h2>
        <p className="jv-label">
          {fmtNum(vp.completatiOggi)} completati oggi · {vp.inElaborazione} in elaborazione · {vp.inCoda} in coda
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        {/* Colonna stato archivio */}
        <div className="flex flex-col justify-between gap-4">
          <StorageBar used={vp.storageUsed} total={vp.storageTotal} />

          <div>
            <div className="flex items-baseline justify-between">
              <p className="jv-label">Catalogazione AI</p>
              <p className="jv-num text-[12px] text-[#B0CEE2]">
                {fmtNum(vp.catalogati)} / {fmtNum(vp.totaleVideo)} video
              </p>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--jv-steel)_30%,transparent)]"
              role="img"
              aria-label={`Catalogati il ${catalogPct}% dei video`}
            >
              <motion.div
                className="h-full rounded-full bg-[#B0CEE2]"
                initial={{ width: 0 }}
                animate={{ width: `${catalogPct}%` }}
                transition={{ duration: 1.2, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          {/* Coda pubblicazione YouTube (conferma manuale del Titolare — D-07) */}
          <button
            type="button"
            className="flex items-center justify-between rounded-lg border border-[color-mix(in_oklab,var(--jv-orange)_45%,transparent)] bg-[var(--jv-orange-soft)] px-3.5 py-3 text-left outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--jv-orange)_22%,transparent)] focus-visible:ring-2 focus-visible:ring-[#E95D2C]/70"
          >
            <span className="flex items-center gap-2.5">
              <Youtube className="h-4.5 w-4.5 text-[#E95D2C]" aria-hidden />
              <span>
                <span className="block text-[13px] font-semibold text-[#E95D2C]">
                  {vp.youtubeInAttesa} video pronti per YouTube
                </span>
                <span className="jv-label mt-0.5">Titolo, descrizione e capitoli preparati · serve conferma</span>
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end leading-tight">
              <span className="jv-num text-[15px] font-bold text-[#E95D2C]">{fmtNum(vp.youtubeMese)}</span>
              <span className="jv-label">pubblicati</span>
            </span>
          </button>
        </div>

        {/* Coda elaborazione */}
        <ul className="space-y-2">
          {vp.jobs.map((job, i) => (
            <JobRow key={job.id} job={job} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
