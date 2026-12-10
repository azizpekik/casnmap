"use client";

import React from "react";
import { Building2, Globe, MapPin, Users, Wallet } from "lucide-react";
import type { FormationSummary } from "@/types/formation";
import {
  COMPETITION_META,
  GEO_PRECISION_META,
  cn,
  formatDistance,
  formatRatio,
  formatSalaryRange,
} from "@/lib/format";

interface FormationCardProps {
  formation: FormationSummary;
  selected: boolean;
  onSelect: (formation: FormationSummary) => void;
  onHover?: (formasiId: string | null) => void;
}

function getPengadaanBadgeClass(jp: string): string {
  if (jp === "CPNS") {
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70";
  }
  if (jp === "PPPK Nakes") {
    return "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70";
  }
  if (jp === "PPPK Guru") {
    return "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70";
  }
  return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
}

export function getJenisFormasiBadgeClass(jenisFormasi: string): string {
  const upper = jenisFormasi.toUpperCase();
  if (upper === "UMUM") {
    return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-700";
  }
  if (upper.includes("PAPUA") || upper.includes("KALIMANTAN")) {
    return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70";
  }
  if (upper.includes("TERBAIK") || upper.includes("CUMLAUDE")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70";
  }
  if (upper.includes("DISABILITAS")) {
    return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70";
  }
  return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70";
}

export function FormationCard({
  formation,
  selected,
  onSelect,
  onHover,
}: FormationCardProps) {
  const comp = COMPETITION_META[formation.tingkat_persaingan];
  const geo = GEO_PRECISION_META[formation.geo_precision];

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(formation)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(formation);
        }
      }}
      onMouseEnter={() => onHover?.(formation.formasi_id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "group relative cursor-pointer rounded-2xl border p-3.5 text-left transition-all",
        selected
          ? "border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/25 shadow-sm dark:border-blue-400 dark:bg-blue-950/30"
          : "border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700"
      )}
    >
      {/* Top badges: Always display Jenis Pengadaan + Jenis Formasi (UMUM / PUTRA/PUTRI PAPUA / etc.) */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
              getPengadaanBadgeClass(formation.jenis_pengadaan)
            )}
          >
            {formation.jenis_pengadaan}
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase",
              getJenisFormasiBadgeClass(formation.jenis_formasi_nm)
            )}
          >
            {formation.jenis_formasi_nm}
          </span>
        </div>

        {/* Competition pill */}
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold tabular-nums",
            comp.badgeClass
          )}
          title={comp.description}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: comp.colorHex }}
          />
          <span>{comp.shortLabel}</span>
          {formation.rasio_persaingan != null && (
            <span className="opacity-85">
              · {formatRatio(formation.rasio_persaingan)}
            </span>
          )}
        </span>
      </div>

      {/* Jabatan & Instansi */}
      <h3 className="line-clamp-2 text-[14px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-50 dark:group-hover:text-blue-400">
        {formation.jabatan_nm}
      </h3>

      <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="truncate">{formation.ins_nm}</span>
      </div>

      <div className="mt-0.5 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        {formation.geo_precision === "national" ? (
          <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
        ) : (
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
        )}
        <span className="line-clamp-1">
          {formation.geo_label || formation.lokasi_nm}
        </span>
      </div>

      {/* Key metrics row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-100">
            <Wallet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{formatSalaryRange(formation.gaji_min, formation.gaji_max)}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            <span>{formation.jumlah_formasi} kuota</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {formation.distance_km != null && (
            <span className="rounded-md bg-blue-600/10 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
              {formatDistance(formation.distance_km)}
            </span>
          )}
          <span
            className={cn(
              "rounded-md border px-1.5 py-0.5 text-[10px] font-medium",
              geo.badgeClass
            )}
          >
            {geo.shortLabel}
          </span>
        </div>
      </div>

      {/* Education chips */}
      {formation.pendidikan.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {formation.pendidikan.slice(0, 2).map((edu) => (
            <span
              key={edu}
              className="max-w-[180px] truncate rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {edu}
            </span>
          ))}
          {formation.pendidikan.length > 2 && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              +{formation.pendidikan.length - 2} lainnya
            </span>
          )}
        </div>
      )}
    </article>
  );
}
