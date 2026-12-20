"use client";

import Link from "next/link";

export default function PrintButton() {
  return (
    <div className="mb-6 flex items-center justify-between print:hidden">
      <Link
        href="/reservations"
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        ← Kembali ke Reservasi Saya
      </Link>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
      >
        Cetak / Simpan PDF
      </button>
    </div>
  );
}