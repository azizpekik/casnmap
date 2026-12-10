"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  Briefcase,
  ChevronDown,
  Filter,
  Flame,
  GraduationCap,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  CompetitionTier,
  FilterFacetsResponse,
  InstansiKategori,
  SearchFilters,
} from "@/types/formation";
import { cn, formatRupiahCompact } from "@/lib/format";

interface FilterBarProps {
  filters: SearchFilters;
  facets: FilterFacetsResponse | null;
  onUpdateFilters: (patch: Partial<SearchFilters>) => void;
  onSelectEvent: (eventId: string) => void;
  onResetFilters: () => void;
}

const SALARY_PRESETS = [
  { label: "Semua Gaji", value: undefined },
  { label: "≥ Rp 5 jt", value: 5_000_000 },
  { label: "≥ Rp 6 jt", value: 6_000_000 },
  { label: "≥ Rp 8 jt", value: 8_000_000 },
  { label: "≥ Rp 10 jt", value: 10_000_000 },
];

const COMPETITION_OPTIONS: Array<{ value: CompetitionTier | ""; label: string }> = [
  { value: "", label: "Semua Persaingan" },
  { value: "sepi", label: "Sepi Peminat (< 1:5)" },
  { value: "sedang", label: "Sedang (1:5 – 1:20)" },
  { value: "ketat", label: "Ketat (1:20 – 1:50)" },
  { value: "sangat_ketat", label: "Sangat Ketat (> 1:50)" },
  { value: "belum_tersedia", label: "Belum Ada Data Pelamar" },
];

export function FilterBar({
  filters,
  facets,
  onUpdateFilters,
  onSelectEvent,
  onResetFilters,
}: FilterBarProps) {
  const [keywordInput, setKeywordInput] = useState(filters.q ?? "");
  const [openEduPopover, setOpenEduPopover] = useState(false);
  const [openAdvanced, setOpenAdvanced] = useState(false);
  const [openMobileFilters, setOpenMobileFilters] = useState(false);
  const [jurusanSearch, setJurusanSearch] = useState(filters.pendidikan ?? "");
  const [remoteMajors, setRemoteMajors] = useState<string[] | null>(null);
  const [loadingMajors, setLoadingMajors] = useState(false);

  const eduRef = useRef<HTMLDivElement>(null);
  const advRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setKeywordInput(filters.q ?? "");
  }, [filters.q]);

  useEffect(() => {
    setJurusanSearch(filters.pendidikan ?? "");
  }, [filters.pendidikan]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const cleaned = keywordInput.trim() || undefined;
      if (cleaned !== (filters.q || undefined)) {
        onUpdateFilters({ q: cleaned, page: 1 });
      }
    }, 260);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keywordInput]);

  // Live search across ALL unique SSCASN 2026 majors when pendidikan UI is open
  useEffect(() => {
    if (!openEduPopover && !openMobileFilters) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingMajors(true);
      try {
        const sp = new URLSearchParams();
        sp.set("eduQ", jurusanSearch.trim());
        if (filters.eventId) sp.set("eventId", filters.eventId);
        if (filters.jenjang) sp.set("jenjang", filters.jenjang);
        const res = await fetch(`/api/filters?${sp.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const json = (await res.json()) as { pendidikan?: string[] };
          setRemoteMajors(json.pendidikan ?? []);
        }
      } catch {
        // ignore abort
      } finally {
        if (!controller.signal.aborted) setLoadingMajors(false);
      }
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [openEduPopover, openMobileFilters, jurusanSearch, filters.eventId, filters.jenjang]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (eduRef.current && !eduRef.current.contains(e.target as Node)) {
        setOpenEduPopover(false);
      }
      if (advRef.current && !advRef.current.contains(e.target as Node)) {
        setOpenAdvanced(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const displayedMajors =
    remoteMajors ?? (facets?.pendidikan ?? []).slice(0, 30);

  const advancedCount = [
    filters.instansiKategori,
    filters.gajiMin,
    filters.disableOnly ? "1" : undefined,
    filters.insNm,
  ].filter(Boolean).length;

  const mobileTotalFilterCount = [
    filters.jenjang,
    filters.pendidikan,
    filters.jenisPengadaan,
    filters.jenisFormasi,
    filters.persaingan,
    filters.instansiKategori,
    filters.gajiMin,
    filters.disableOnly ? "1" : undefined,
    filters.insNm,
  ].filter(Boolean).length;

  const hasAnyActiveFilter = Boolean(filters.q || mobileTotalFilterCount > 0);

  const eduButtonLabel = filters.pendidikan
    ? filters.pendidikan
    : filters.jenjang
      ? `Jenjang ${filters.jenjang}`
      : "Pendidikan";

  const events = facets?.events ?? [];
  const totalAllEvents = events.reduce((s, e) => s + e.count, 0);

  return (
    <div className="relative z-30 border-b border-slate-200/90 bg-slate-50/90 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
      {/* Official SSCASN Recruitment Event Tabs (clean horizontal scroll on mobile) */}
      {events.length > 0 && (
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-slate-200/70 bg-white/80 px-3 py-1.5 sm:px-4 dark:border-slate-800/80 dark:bg-slate-950/60">
          {events.map((ev) => {
            const active = filters.eventId === ev.event_id;
            return (
              <button
                key={ev.event_id}
                type="button"
                onClick={() => onSelectEvent(ev.event_id)}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all sm:px-3 sm:text-xs",
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <span>{ev.nama_event}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  )}
                >
                  {ev.count.toLocaleString("id-ID")}
                </span>
              </button>
            );
          })}
          {events.length > 1 && (
            <button
              type="button"
              onClick={() => onSelectEvent("all")}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all sm:px-3 sm:text-xs",
                !filters.eventId || filters.eventId === "all"
                  ? "bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-900"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:text-slate-300"
              )}
            >
              <span>Semua Event</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                  !filters.eventId || filters.eventId === "all"
                    ? "bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900"
                    : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300"
                )}
              >
                {totalAllEvents.toLocaleString("id-ID")}
              </span>
            </button>
          )}
        </div>
      )}

      {/* ================= MOBILE COMPACT SINGLE-ROW FILTER BAR (< md) ================= */}
      <div className="px-3 py-1.5 md:hidden">
        <div className="flex items-center gap-1.5">
          {/* Keyword Search */}
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Cari jabatan, instansi..."
              aria-label="Cari kata kunci formasi"
              className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-6 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {keywordInput && (
              <button
                type="button"
                onClick={() => {
                  setKeywordInput("");
                  onUpdateFilters({ q: undefined, page: 1 });
                }}
                aria-label="Hapus kata kunci"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Mobile Filter Sheet Trigger */}
          <button
            type="button"
            onClick={() => setOpenMobileFilters(true)}
            className={cn(
              "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors",
              mobileTotalFilterCount > 0
                ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter</span>
            {mobileTotalFilterCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                {mobileTotalFilterCount}
              </span>
            )}
          </button>

          {hasAnyActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setKeywordInput("");
                setJurusanSearch("");
                onResetFilters();
              }}
              aria-label="Reset semua filter"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Active filter pills strip on mobile (single scrollable row) */}
        {mobileTotalFilterCount > 0 && (
          <div className="no-scrollbar mt-1.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {filters.pendidikan && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                {filters.pendidikan}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ pendidikan: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.jenjang && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                {filters.jenjang}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ jenjang: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.jenisPengadaan && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                {filters.jenisPengadaan}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ jenisPengadaan: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.jenisFormasi && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                {filters.jenisFormasi}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ jenisFormasi: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.insNm && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {filters.insNm}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ insNm: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.gajiMin && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                ≥ {formatRupiahCompact(filters.gajiMin)}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ gajiMin: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ================= DESKTOP / TABLET INLINE FILTER BAR (>= md) ================= */}
      <div className="hidden px-4 py-2 md:block">
        <div className="flex flex-wrap items-center gap-2">
          {/* Keyword Search */}
          <div className="relative min-w-[180px] flex-1 max-w-[230px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Cari jabatan, instansi, unit..."
              aria-label="Cari kata kunci formasi"
              className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {keywordInput && (
              <button
                type="button"
                onClick={() => {
                  setKeywordInput("");
                  onUpdateFilters({ q: undefined, page: 1 });
                }}
                aria-label="Hapus kata kunci"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Pendidikan Popover */}
          <div ref={eduRef} className="relative">
            <button
              type="button"
              onClick={() => setOpenEduPopover((s) => !s)}
              className={cn(
                "inline-flex h-8 max-w-[230px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                filters.jenjang || filters.pendidikan
                  ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              )}
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{eduButtonLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
            </button>

            {openEduPopover && (
              <div className="absolute left-0 top-full z-50 mt-1.5 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Kualifikasi Pendidikan
                  </span>
                  {(filters.jenjang || filters.pendidikan) && (
                    <button
                      type="button"
                      onClick={() => {
                        setJurusanSearch("");
                        onUpdateFilters({
                          jenjang: undefined,
                          pendidikan: undefined,
                          page: 1,
                        });
                      }}
                      className="cursor-pointer text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Hapus
                    </button>
                  )}
                </div>

                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {(
                    facets?.jenjang ?? [
                      "SMA/SMK",
                      "D-III",
                      "D-IV",
                      "S-1",
                      "Profesi",
                      "S-2",
                    ]
                  ).map((j) => {
                    const active = filters.jenjang === j;
                    return (
                      <button
                        key={j}
                        type="button"
                        onClick={() =>
                          onUpdateFilters({
                            jenjang: active ? undefined : j,
                            page: 1,
                          })
                        }
                        className={cn(
                          "cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors",
                          active
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        )}
                      >
                        {j}
                      </button>
                    );
                  })}
                </div>

                <div className="relative mb-2">
                  <input
                    type="text"
                    value={jurusanSearch}
                    onChange={(e) => setJurusanSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onUpdateFilters({
                          pendidikan: jurusanSearch.trim() || undefined,
                          page: 1,
                        });
                        setOpenEduPopover(false);
                      }
                    }}
                    placeholder="Ketik jurusan (mis. D-III REKAM MEDIS)..."
                    className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 pr-7 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  {loadingMajors && (
                    <Loader2 className="absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-blue-500" />
                  )}
                </div>

                <div className="max-h-52 space-y-0.5 overflow-y-auto">
                  {displayedMajors.map((major) => {
                    const selected =
                      filters.pendidikan?.toLowerCase() === major.toLowerCase();
                    return (
                      <button
                        key={major}
                        type="button"
                        onClick={() => {
                          onUpdateFilters({
                            pendidikan: selected ? undefined : major,
                            page: 1,
                          });
                          setOpenEduPopover(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                          selected
                            ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        )}
                      >
                        <span className="truncate">{major}</span>
                      </button>
                    );
                  })}
                  {!loadingMajors &&
                    displayedMajors.length === 0 &&
                    jurusanSearch.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateFilters({
                            pendidikan: jurusanSearch.trim(),
                            page: 1,
                          });
                          setOpenEduPopover(false);
                        }}
                        className="w-full cursor-pointer rounded-lg bg-blue-50 px-2.5 py-2 text-left text-xs font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                      >
                        Cari jurusan &ldquo;{jurusanSearch.trim()}&rdquo;
                      </button>
                    )}
                </div>
              </div>
            )}
          </div>

          {/* Jenis Pengadaan */}
          <div className="relative flex items-center">
            <Briefcase className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Filter Jenis Pengadaan"
              value={filters.jenisPengadaan ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  jenisPengadaan: e.target.value || undefined,
                  page: 1,
                })
              }
              className={cn(
                "h-8 cursor-pointer rounded-lg border pl-8 pr-2.5 text-xs font-medium focus:outline-none",
                filters.jenisPengadaan
                  ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              )}
            >
              <option value="">CPNS &amp; PPPK</option>
              {(
                facets?.jenisPengadaan ?? [
                  "CPNS",
                  "PPPK Guru",
                  "PPPK Nakes",
                  "PPPK Teknis",
                ]
              ).map((jp) => (
                <option key={jp} value={jp}>
                  {jp}
                </option>
              ))}
            </select>
          </div>

          {/* Jenis Formasi */}
          <div className="relative flex items-center">
            <Award className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-amber-500" />
            <select
              aria-label="Filter Jenis Formasi"
              value={filters.jenisFormasi ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  jenisFormasi: e.target.value || undefined,
                  page: 1,
                })
              }
              className={cn(
                "h-8 max-w-[195px] cursor-pointer rounded-lg border pl-8 pr-2.5 text-xs font-medium focus:outline-none",
                filters.jenisFormasi
                  ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              )}
            >
              <option value="">Semua Jenis Formasi</option>
              {(
                facets?.jenisFormasi ?? [
                  "UMUM",
                  "LULUSAN TERBAIK",
                  "PENYANDANG DISABILITAS",
                  "PUTRA/PUTRI PAPUA",
                ]
              ).map((jf) => (
                <option key={jf} value={jf}>
                  {jf}
                </option>
              ))}
            </select>
          </div>

          {/* Tingkat Persaingan */}
          <div className="relative flex items-center">
            <Flame className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-emerald-500" />
            <select
              aria-label="Filter Tingkat Persaingan"
              value={filters.persaingan ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  persaingan: (e.target.value || undefined) as
                    | CompetitionTier
                    | undefined,
                  page: 1,
                })
              }
              className={cn(
                "h-8 cursor-pointer rounded-lg border pl-8 pr-2.5 text-xs font-medium focus:outline-none",
                filters.persaingan
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              )}
            >
              {COMPETITION_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Lanjutan Popover */}
          <div ref={advRef} className="relative">
            <button
              type="button"
              onClick={() => setOpenAdvanced((s) => !s)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                advancedCount > 0
                  ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter Lanjutan</span>
              {advancedCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {advancedCount}
                </span>
              )}
            </button>

            {openAdvanced && (
              <div className="absolute right-0 top-full z-50 mt-1.5 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Instansi / Kementerian
                    </label>
                    <select
                      value={filters.insNm ?? ""}
                      onChange={(e) =>
                        onUpdateFilters({
                          insNm: e.target.value || undefined,
                          page: 1,
                        })
                      }
                      className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      <option value="">Semua Instansi</option>
                      {(facets?.instansi ?? []).map((inst) => (
                        <option key={inst} value={inst}>
                          {inst}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Kategori Instansi
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { v: undefined, l: "Semua" },
                          { v: "pusat", l: "Pusat" },
                          { v: "daerah", l: "Pemda" },
                        ] as Array<{ v: InstansiKategori | undefined; l: string }>
                      ).map((opt) => (
                        <button
                          key={opt.l}
                          type="button"
                          onClick={() =>
                            onUpdateFilters({ instansiKategori: opt.v, page: 1 })
                          }
                          className={cn(
                            "h-7 cursor-pointer rounded-lg text-xs font-medium transition-colors",
                            filters.instansiKategori === opt.v
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                          )}
                        >
                          {opt.l}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Estimasi Gaji Minimum
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SALARY_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            onUpdateFilters({ gajiMin: preset.value, page: 1 })
                          }
                          className={cn(
                            "cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium transition-colors",
                            filters.gajiMin === preset.value
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                          )}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={Boolean(filters.disableOnly)}
                      onChange={(e) =>
                        onUpdateFilters({
                          disableOnly: e.target.checked || undefined,
                          page: 1,
                        })
                      }
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Hanya formasi ramah disabilitas</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {hasAnyActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setKeywordInput("");
                setJurusanSearch("");
                onResetFilters();
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Active filter chips on desktop */}
        {(filters.insNm ||
          filters.jenisFormasi ||
          filters.gajiMin ||
          filters.instansiKategori ||
          filters.disableOnly) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Filter className="h-3 w-3 text-slate-400" />
            {filters.insNm && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                {filters.insNm}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ insNm: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.jenisFormasi && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/80 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                {filters.jenisFormasi}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFilters({ jenisFormasi: undefined, page: 1 })
                  }
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.instansiKategori && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                {filters.instansiKategori === "pusat"
                  ? "Instansi Pusat"
                  : "Pemerintah Daerah"}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFilters({ instansiKategori: undefined, page: 1 })
                  }
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.gajiMin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                Gaji ≥ {formatRupiahCompact(filters.gajiMin)}
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ gajiMin: undefined, page: 1 })}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.disableOnly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                Ramah Disabilitas
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFilters({ disableOnly: undefined, page: 1 })
                  }
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ================= MOBILE FULL-SCREEN FILTER SHEET (Portaled to document.body to avoid backdrop-blur containing-block clipping) ================= */}
      {openMobileFilters &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter Formasi CASN"
            className="fixed inset-0 z-[70] flex flex-col justify-end md:hidden"
          >
            <div
              onClick={() => setOpenMobileFilters(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            />
            <div className="relative z-10 flex max-h-[88dvh] flex-col rounded-t-3xl border-t border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950">
              {/* Sheet handle + header */}
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Filter Formasi CASN
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenMobileFilters(false)}
                  aria-label="Tutup filter"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable filter controls */}
              <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                {/* Pendidikan */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Kualifikasi Pendidikan
                    </label>
                    {(filters.jenjang || filters.pendidikan) && (
                      <button
                        type="button"
                        onClick={() => {
                          setJurusanSearch("");
                          onUpdateFilters({
                            jenjang: undefined,
                            pendidikan: undefined,
                            page: 1,
                          });
                        }}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {(
                      facets?.jenjang ?? [
                        "SMA/SMK",
                        "D-III",
                        "D-IV",
                        "S-1",
                        "Profesi",
                        "S-2",
                      ]
                    ).map((j) => {
                      const active = filters.jenjang === j;
                      return (
                        <button
                          key={j}
                          type="button"
                          onClick={() =>
                            onUpdateFilters({
                              jenjang: active ? undefined : j,
                              page: 1,
                            })
                          }
                          className={cn(
                            "rounded-lg px-2.5 py-1.5 text-xs font-semibold",
                            active
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          )}
                        >
                          {j}
                        </button>
                      );
                    })}
                  </div>
                  <div className="relative mb-2">
                    <input
                      type="text"
                      value={jurusanSearch}
                      onChange={(e) => setJurusanSearch(e.target.value)}
                      placeholder="Ketik jurusan (mis. D-III KEPERAWATAN)..."
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-8 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    {loadingMajors && (
                      <Loader2 className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-blue-500" />
                    )}
                  </div>
                  <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200/80 bg-slate-50/60 p-1.5 dark:border-slate-800 dark:bg-slate-900/60">
                    {displayedMajors.slice(0, 18).map((major) => {
                      const selected =
                        filters.pendidikan?.toLowerCase() === major.toLowerCase();
                      return (
                        <button
                          key={major}
                          type="button"
                          onClick={() =>
                            onUpdateFilters({
                              pendidikan: selected ? undefined : major,
                              page: 1,
                            })
                          }
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs",
                            selected
                              ? "bg-blue-600 font-semibold text-white"
                              : "text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
                          )}
                        >
                          <span className="truncate">{major}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Jenis Pengadaan + Jenis Formasi */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-100">
                      Jenis Pengadaan
                    </label>
                    <select
                      value={filters.jenisPengadaan ?? ""}
                      onChange={(e) =>
                        onUpdateFilters({
                          jenisPengadaan: e.target.value || undefined,
                          page: 1,
                        })
                      }
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="">CPNS &amp; PPPK</option>
                      {(
                        facets?.jenisPengadaan ?? [
                          "CPNS",
                          "PPPK Guru",
                          "PPPK Nakes",
                          "PPPK Teknis",
                        ]
                      ).map((jp) => (
                        <option key={jp} value={jp}>
                          {jp}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-100">
                      Jenis Formasi
                    </label>
                    <select
                      value={filters.jenisFormasi ?? ""}
                      onChange={(e) =>
                        onUpdateFilters({
                          jenisFormasi: e.target.value || undefined,
                          page: 1,
                        })
                      }
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="">Semua Jenis</option>
                      {(
                        facets?.jenisFormasi ?? [
                          "UMUM",
                          "LULUSAN TERBAIK",
                          "PENYANDANG DISABILITAS",
                          "PUTRA/PUTRI PAPUA",
                        ]
                      ).map((jf) => (
                        <option key={jf} value={jf}>
                          {jf}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Instansi & Tingkat Persaingan */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-100">
                    Instansi / Kementerian
                  </label>
                  <select
                    value={filters.insNm ?? ""}
                    onChange={(e) =>
                      onUpdateFilters({
                        insNm: e.target.value || undefined,
                        page: 1,
                      })
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">Semua Instansi</option>
                    {(facets?.instansi ?? []).map((inst) => (
                      <option key={inst} value={inst}>
                        {inst}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-100">
                    Tingkat Persaingan
                  </label>
                  <select
                    value={filters.persaingan ?? ""}
                    onChange={(e) =>
                      onUpdateFilters({
                        persaingan: (e.target.value || undefined) as
                          | CompetitionTier
                          | undefined,
                        page: 1,
                      })
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {COMPETITION_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Minimum Gaji */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-100">
                    Estimasi Gaji Minimum
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SALARY_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          onUpdateFilters({ gajiMin: preset.value, page: 1 })
                        }
                        className={cn(
                          "rounded-lg px-2.5 py-1.5 text-xs font-semibold",
                          filters.gajiMin === preset.value
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Disabilitas */}
                <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={Boolean(filters.disableOnly)}
                    onChange={(e) =>
                      onUpdateFilters({
                        disableOnly: e.target.checked || undefined,
                        page: 1,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>Hanya formasi ramah disabilitas</span>
                </label>
              </div>

              {/* Sticky Bottom Bar */}
              <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => {
                    setKeywordInput("");
                    setJurusanSearch("");
                    onResetFilters();
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setOpenMobileFilters(false)}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm"
                >
                  Terapkan Filter
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
