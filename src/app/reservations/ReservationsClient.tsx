"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export type MyReservation = {
  id: number;
  facilityName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: string;
  adminNote?: string | null;
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  PENDING: {
    label: "Menunggu",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  APPROVED: {
    label: "Disetujui",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  REJECTED: {
    label: "Ditolak",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  CANCELLED: {
    label: "Dibatalkan",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export default function ReservationsClient({
  reservations: initialReservations,
}: {
  reservations: MyReservation[];
}) {
  const router = useRouter();
  const [reservations, setReservations] =
    useState<MyReservation[]>(initialReservations);
  const [filter, setFilter] = useState<string>("ALL");
  const [confirmTarget, setConfirmTarget] = useState<MyReservation | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered =
    filter === "ALL"
      ? reservations
      : reservations.filter((r) => r.status === filter);

  async function handleCancel() {
    if (!confirmTarget) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/reservations/${confirmTarget.id}`, {
        method: "PATCH",
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal membatalkan reservasi.");
        return;
      }

      setReservations((prev) =>
        prev.map((item) =>
          item.id === confirmTarget.id ? { ...item, status: "CANCELLED" } : item
        )
      );
      setConfirmTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Halaman */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Reservasi Saya
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pantau status pengajuan, batalkan reservasi yang menunggu, atau cetak
          bukti reservasi yang telah disetujui.
        </p>
      </div>

      {/* Filter Status */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {[
          { key: "ALL", label: "Semua" },
          { key: "PENDING", label: "Menunggu" },
          { key: "APPROVED", label: "Disetujui" },
          { key: "REJECTED", label: "Ditolak" },
          { key: "CANCELLED", label: "Dibatalkan" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filter === tab.key
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tabel Reservasi */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Ruangan</th>
              <th className="px-5 py-3.5">Tanggal</th>
              <th className="px-5 py-3.5">Waktu</th>
              <th className="px-5 py-3.5">Keperluan</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-slate-500"
                >
                  Belum ada data reservasi untuk filter ini.
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const badge = STATUS_BADGE[r.status] ?? {
                  label: r.status,
                  className: "bg-slate-100 text-slate-600 border-slate-200",
                };

                return (
                  <tr
                    key={r.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">
                        {r.facilityName}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                      {r.date}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                      {r.startTime} – {r.endTime}
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      <div>{r.purpose}</div>
                      {r.adminNote && (
                        <div className="mt-1 text-xs text-blue-600">
                          Catatan: {r.adminNote}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                      {r.status === "APPROVED" && (
                        <Link
                          href={`/reservations/${r.id}/print`}
                          className="inline-block rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          Cetak
                        </Link>
                      )}
                      {r.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg(null);
                            setConfirmTarget(r);
                          }}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          Batalkan
                        </button>
                      ) : r.status !== "APPROVED" ? (
                        <span className="text-slate-400">—</span>
                      ) : null}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Konfirmasi Pembatalan */}
      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              Batalkan Reservasi?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Apakah kamu yakin ingin membatalkan reservasi{" "}
              <span className="font-semibold text-slate-900">
                {confirmTarget.facilityName}
              </span>{" "}
              pada tanggal{" "}
              <span className="font-semibold text-slate-900">
                {confirmTarget.date}
              </span>{" "}
              ({confirmTarget.startTime} – {confirmTarget.endTime})?
            </p>

            {errorMsg && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {errorMsg}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => setConfirmTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleCancel}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? "Membatalkan..." : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}