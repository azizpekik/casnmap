"use client";

import React, { useState } from "react";
import {
  Accessibility,
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  Info,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
  X,
  ZoomIn,
} from "lucide-react";
import type { CompetitionTier, FormationDetail } from "@/types/formation";
import {
  COMPETITION_META,
  GEO_PRECISION_META,
  cn,
  estimatePassChancePercent,
  formatDistance,
  formatRatio,
  formatSalaryRange,
} from "@/lib/format";
import { getJenisFormasiBadgeClass } from "./FormationCard";

export interface ClusterDrawerItem {
  formasi_id: string;
  jabatan_nm: string;
  ins_nm: string;
  jenis_pengadaan: string;
  jenis_formasi_nm: string;
  jumlah_formasi: number;
  rasio_persaingan: number | null;
  tingkat_persaingan: CompetitionTier;
  gaji_min: number | null;
  gaji_max: number | null;
  geo_label: string | null;
}

export interface ClusterDrawerContext {
  items: ClusterDrawerItem[];
  totalInCluster: number;
  centerLat: number;
  centerLng: number;
  loadingItems?: boolean;
}

interface FormationDetailDrawerProps {
  detail: FormationDetail | null;
  loading: boolean;
  error: string | null;
  open: boolean;
  selectedFormasiId: string | null;
  clusterContext: ClusterDrawerContext | null;
  onClose: () => void;
  onBackToClusterList: () => void;
  onSelectFormasiId: (formasiId: string) => void;
  onZoomToCoords?: (lat: number, lng: number) => void;
}

export function FormationDetailDrawer({
  detail,
  loading,
  error,
  open,
  selectedFormasiId,
  clusterContext,
  onClose,
  onBackToClusterList,
  onSelectFormasiId,
  onZoomToCoords,
}: FormationDetailDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  // Step 1 Mode: When a multi-formation map bubble is clicked and the user hasn't picked one yet,
  // show ONLY the full-height scrollable list so none of the items are covered or cramped!
  const isClusterListView = Boolean(clusterContext && !selectedFormasiId);

  const comp = detail ? COMPETITION_META[detail.tingkat_persaingan] : null;
  const geo = detail ? GEO_PRECISION_META[detail.geo_precision] : null;
  const chancePct = detail
    ? estimatePassChancePercent(detail.rasio_persaingan)
    : null;

  const googleMapsUrl =
    detail && detail.lat != null && detail.lng != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${detail.lat},${detail.lng}`
      : null;

  const handleCopySummary = async () => {
    if (!detail) return;
    const text = [
      `${detail.jabatan_nm} (${detail.jenis_pengadaan} - ${detail.jenis_formasi_nm})`,
      detail.nama_event ? `Event: ${detail.nama_event}` : "",
      `Instansi: ${detail.ins_nm}`,
      `Penempatan: ${detail.lokasi_nm}`,
      `Kuota: ${detail.jumlah_formasi} | Gaji: ${formatSalaryRange(detail.gaji_min, detail.gaji_max, false)}`,
      detail.usia_min && detail.usia_max
        ? `Rentang Usia: ${detail.usia_min} – ${detail.usia_max} tahun`
        : "",
      detail.rasio_persaingan != null
        ? `Persaingan: ${formatRatio(detail.rasio_persaingan)} (${detail.jumlah_pelamar} pelamar)`
        : "",
      detail.pendidikan.length > 0
        ? `Pendidikan: ${detail.pendidikan.join(" | ")}`
        : "",
      `Portal SSCASN: ${detail.sscasn_url}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex justify-end">
      {/* Backdrop on smaller screens */}
      <div
        onClick={onClose}
        className="pointer-events-auto fixed inset-0 bg-slate-950/35 backdrop-blur-[1px] lg:hidden"
      />

      <section
        aria-label={
          isClusterListView ? "Daftar formasi di titik peta" : "Detail formasi CASN"
        }
        className="pointer-events-auto relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        {isClusterListView && clusterContext ? (
          /* ================= STEP 1: FULL-HEIGHT CLUSTER LIST VIEW ================= */
          <>
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/80">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {clusterContext.loadingItems
                      ? `Memuat ${clusterContext.totalInCluster.toLocaleString("id-ID")} formasi...`
                      : clusterContext.totalInCluster > clusterContext.items.length
                        ? `${clusterContext.items.length} dari ${clusterContext.totalInCluster.toLocaleString("id-ID")} Formasi di Area Ini`
                        : `${clusterContext.items.length} Formasi di Titik / Area Ini`}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pilih salah satu formasi di bawah untuk melihat detail lengkapnya.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {onZoomToCoords && (
                  <button
                    type="button"
                    onClick={() =>
                      onZoomToCoords(
                        clusterContext.centerLat,
                        clusterContext.centerLng
                      )
                    }
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ZoomIn className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Perbesar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup daftar formasi"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50/50 p-4 dark:bg-slate-950">
              {clusterContext.loadingItems ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ))
              ) : error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                  {error}
                </div>
              ) : (
                clusterContext.items.map((cItem, idx) => (
                  <button
                    key={cItem.formasi_id}
                    type="button"
                    onClick={() => onSelectFormasiId(cItem.formasi_id)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left transition-all hover:border-blue-400 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-blue-500"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold tabular-nums text-slate-400">
                          #{idx + 1}
                        </span>
                        <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-blue-700 ring-1 ring-blue-600/15 dark:bg-blue-950/60 dark:text-blue-300">
                          {cItem.jenis_pengadaan}
                        </span>
                        <span
                          className={cn(
                            "rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                            getJenisFormasiBadgeClass(cItem.jenis_formasi_nm)
                          )}
                        >
                          {cItem.jenis_formasi_nm}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                        {cItem.jabatan_nm}
                      </h3>

                      <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{cItem.ins_nm}</span>
                      </div>

                      {cItem.geo_label && (
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                          <span className="truncate">{cItem.geo_label}</span>
                        </div>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-2 text-xs tabular-nums dark:border-slate-800">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                          <Wallet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          {formatSalaryRange(cItem.gaji_min, cItem.gaji_max)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {cItem.jumlah_formasi} kuota
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-slate-600 dark:group-hover:text-blue-400" />
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          /* ================= STEP 2: FULL-HEIGHT DETAIL VIEW ================= */
          <>
            {/* Back bar when drilled down from a cluster list */}
            {clusterContext && clusterContext.items.length > 1 && (
              <div className="flex items-center justify-between gap-2 border-b border-blue-200/70 bg-blue-50/70 px-4 py-2 dark:border-blue-900/60 dark:bg-blue-950/40">
                <button
                  type="button"
                  onClick={onBackToClusterList}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-100/80 dark:text-blue-300 dark:hover:bg-blue-900/50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>
                    Kembali ke daftar (
                    {clusterContext.totalInCluster.toLocaleString("id-ID")}{" "}
                    formasi)
                  </span>
                </button>
                {onZoomToCoords && (
                  <button
                    type="button"
                    onClick={() =>
                      onZoomToCoords(
                        clusterContext.centerLat,
                        clusterContext.centerLng
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100 dark:bg-slate-900 dark:text-blue-300 dark:ring-blue-800"
                  >
                    <ZoomIn className="h-3 w-3" />
                    <span>Perbesar Peta</span>
                  </button>
                )}
              </div>
            )}

            {/* Top bar */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              {loading ? (
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>Memuat detail formasi...</span>
                </div>
              ) : error || !detail ? (
                <div className="flex items-center gap-2 text-sm font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error ?? "Detail formasi tidak tersedia."}</span>
                </div>
              ) : (
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    {detail.nama_event && (
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 ring-1 ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300">
                        {detail.nama_event}
                      </span>
                    )}
                    <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      {detail.jenis_pengadaan}
                    </span>
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase",
                        getJenisFormasiBadgeClass(detail.jenis_formasi_nm)
                      )}
                    >
                      {detail.jenis_formasi_nm}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-white">
                    {detail.jabatan_nm}
                  </h2>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{detail.ins_nm}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup panel detail"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {loading ? (
                <div className="space-y-3 py-8">
                  <div className="h-24 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
                  <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
                </div>
              ) : error || !detail || !comp || !geo ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                  {error ??
                    "Data formasi mungkin telah diperbarui saat sinkronisasi. Silakan klik ulang kartu atau muat ulang daftar."}
                </div>
              ) : (
                <>
                  {/* Competition Analysis Card */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span>Kebutuhan &amp; Tingkat Persaingan</span>
                      </div>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          comp.badgeClass
                        )}
                      >
                        {comp.label}
                      </span>
                    </div>

                    {detail.rasio_persaingan != null && (
                      <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            comp.barClass
                          )}
                          style={{ width: `${comp.barWidthPercent}%` }}
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-950 dark:ring-slate-800">
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          Kebutuhan
                        </div>
                        <div className="mt-0.5 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                          {detail.jumlah_formasi.toLocaleString("id-ID")} org
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-950 dark:ring-slate-800">
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          Pelamar / Submit
                        </div>
                        <div className="mt-0.5 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                          {detail.jumlah_pelamar != null
                            ? detail.jumlah_pelamar.toLocaleString("id-ID")
                            : "Belum dirilis"}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-950 dark:ring-slate-800">
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          Rasio (Peluang)
                        </div>
                        <div className="mt-0.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                          {formatRatio(detail.rasio_persaingan)}
                        </div>
                        {chancePct && (
                          <div className="text-[10px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                            ~{chancePct}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {detail.rasio_persaingan != null
                        ? comp.description
                        : "BKN belum mempublikasikan jumlah pelamar untuk periode ini pada endpoint publik SSCASN."}
                    </p>
                  </div>

                  {/* Salary & Age / Accessibility Cards */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Estimasi Penghasilan</span>
                      </div>
                      <div className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatSalaryRange(
                          detail.gaji_min,
                          detail.gaji_max,
                          false
                        )}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                        Sesuai data resmi portal SSCASN BKN
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {detail.usia_min && detail.usia_max ? (
                          <CalendarClock className="h-3.5 w-3.5 text-blue-600" />
                        ) : (
                          <Users className="h-3.5 w-3.5 text-blue-600" />
                        )}
                        <span>
                          {detail.usia_min && detail.usia_max
                            ? "Rentang Usia & Ketentuan"
                            : "Kategori & Aksesibilitas"}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                        {detail.usia_min && detail.usia_max
                          ? `${detail.usia_min} – ${detail.usia_max} tahun`
                          : detail.instansi_kategori === "pusat"
                            ? "Instansi Pusat"
                            : "Pemerintah Daerah"}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {detail.disable_allowed && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            <Accessibility className="h-3 w-3" />
                            <span>Ramah Disabilitas</span>
                          </span>
                        )}
                        {detail.is_butuh_str && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            <ShieldCheck className="h-3 w-3" />
                            <span>Wajib STR</span>
                          </span>
                        )}
                        {!detail.disable_allowed && !detail.is_butuh_str && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            {detail.instansi_kategori === "pusat"
                              ? "Instansi Pusat"
                              : "Pemerintah Daerah"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Placement & Geo Precision Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        {detail.geo_precision === "national" ? (
                          <Globe className="h-4 w-4 text-indigo-600" />
                        ) : (
                          <MapPin className="h-4 w-4 text-blue-600" />
                        )}
                        <span>Unit Penempatan &amp; Lokasi</span>
                      </div>
                      <span
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[10px] font-semibold",
                          geo.badgeClass
                        )}
                      >
                        {geo.label}
                      </span>
                    </div>

                    <p className="text-xs font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                      {detail.lokasi_nm}
                    </p>

                    {(detail.kabkota_nm || detail.provinsi_nm) && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Wilayah:{" "}
                        {[detail.kabkota_nm, detail.provinsi_nm]
                          .filter(Boolean)
                          .join(", ")}
                        {detail.distance_km != null && (
                          <span className="ml-2 font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                            · {formatDistance(detail.distance_km)} dari pin Anda
                          </span>
                        )}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{geo.explanation}</span>
                    </div>

                    {googleMapsUrl && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>Buka Rute di Google Maps</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    )}
                  </div>

                  {/* Kualifikasi Pendidikan */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      <GraduationCap className="h-4 w-4 text-blue-600" />
                      <span>Kualifikasi Pendidikan</span>
                    </div>
                    {detail.pendidikan.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {detail.pendidikan.map((edu) => (
                          <span
                            key={edu}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {edu}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {detail.group_pendidikan ??
                          "Mengikuti kualifikasi khusus event seleksi (lihat pengumuman resmi instansi)."}
                      </p>
                    )}
                  </div>

                  {/* Deskripsi Pekerjaan */}
                  {detail.deskripsi_jabatan && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        Deskripsi Pekerjaan
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {detail.deskripsi_jabatan}
                      </p>
                    </div>
                  )}

                  {/* Persyaratan Administrasi */}
                  {detail.persyaratan.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        Persyaratan Administrasi ({detail.persyaratan.length}{" "}
                        dokumen)
                      </h3>
                      <ul className="space-y-2">
                        {detail.persyaratan.map((req, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Sibling formations at the exact same location */}
                  {detail.same_location_formations.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        Formasi Lain di Lokasi Ini (
                        {detail.same_location_formations.length})
                      </h3>
                      <div className="space-y-1.5">
                        {detail.same_location_formations.map((sib) => (
                          <button
                            key={sib.formasi_id}
                            type="button"
                            onClick={() => onSelectFormasiId(sib.formasi_id)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-700 dark:hover:bg-blue-950/30"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {sib.jabatan_nm}
                              </div>
                              <div className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                                {sib.jenis_pengadaan} · {sib.jumlah_formasi}{" "}
                                kuota ·{" "}
                                {formatSalaryRange(sib.gaji_min, sib.gaji_max)}
                              </div>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                                getJenisFormasiBadgeClass(sib.jenis_formasi_nm)
                              )}
                            >
                              {sib.jenis_formasi_nm}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Sticky Footer CTAs */}
            {detail && (
              <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/90 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                <a
                  href={detail.sscasn_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                >
                  <span>Buka Portal SSCASN BKN</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
