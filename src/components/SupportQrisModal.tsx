"use client";

import React, { useEffect } from "react";
import { Download, Heart, ShieldCheck, X } from "lucide-react";

interface SupportQrisModalProps {
  open: boolean;
  onClose: () => void;
}

export function SupportQrisModal({ open, onClose }: SupportQrisModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-qris-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-400 dark:ring-rose-900">
              <Heart className="h-4.5 w-4.5 fill-rose-500/20" />
            </div>
            <div>
              <h2
                id="support-qris-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Dukung CASNMap
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                100% gratis untuk seluruh pejuang CASN
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal dukungan"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 py-4">
          <p className="text-center text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Merasa terbantu mencari formasi CASN lewat peta ini? Anda dapat
            memberikan dukungan sukarela via QRIS untuk membantu biaya server
            &amp; pembaruan data.
          </p>

          {/* QRIS Image Frame */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xs dark:border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/qris-dukungan.jpg"
              alt="QRIS Dukungan Jejak Lari Service - NMID ID1026658994656"
              className="mx-auto max-h-[340px] w-full rounded-xl object-contain"
            />
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>Jejak Lari, Service</strong> · NMID:{" "}
              <span className="font-mono">ID1026658994656</span>
            </span>
          </div>

          <p className="mt-2.5 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Bisa di-scan langsung lewat BCA, Livin&apos;, BRImo, GoPay, OVO,
            DANA, ShopeePay, atau simpan gambar QRIS untuk scan dari galeri HP.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/70">
          <a
            href="/qris-dukungan.jpg"
            download="QRIS-Dukungan-CASNMap-Jejak-Lari.jpg"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Simpan Gambar QRIS</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
