"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export type Status = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface AdminReservation {
  id: number;
  userName: string;
  identityNumber: string;
  facilityName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: Status;
  adminNote: string | null;
}

const FILTERS = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"] as const;
const STATUS_OPTIONS: Status[] = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const BADGE: Record<Status, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-slate-200 text-slate-600",
};

export default function AdminClient({ reservations }: { reservations: AdminReservation[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [rejecting, setRejecting] = useState<AdminReservation | null>(null);
  const [note, setNote] = useState("");

  // State untuk modal Edit Status
  const [editing, setEditing] = useState<AdminReservation | null>(null);
  const [editStatus, setEditStatus] = useState<Status>("PENDING");
  const [editNote, setEditNote] = useState("");

  const count = (s: Status) => reservations.filter((r) => r.status === s).length;
  const stats = [
    { label: "Total Pengajuan", value: reservations.length },
    { label: "Menunggu Persetujuan", value: count("PENDING") },
    { label: "Disetujui", value: count("APPROVED") },
  ];
  const shown = filter === "ALL" ? reservations : reservations.filter((r) => r.status === filter);

  async function decide(id: number, status: Status, adminNote = "") {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNote }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? "Gagal memproses pengajuan.");
      } else {
        setRejecting(null);
        setNote("");
        setEditing(null);
        setEditNote("");
      }
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setBusyId(null);
    }
  }

  function openEditModal(r: AdminReservation) {
    setError("");
    setEditing(r);
    setEditStatus(r.status);
    setEditNote(r.adminNote ?? "");
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
          <nav className="flex gap-2 text-sm font-medium">
            <Link href="/admin" className="rounded-xl bg-blue-600 text-white px-4 py-2">Pengajuan</Link>
            <Link href="/admin/facilities" className="rounded-xl bg-white border border-slate-200 text-slate-700 px-4 py-2 hover:border-blue-400">Kelola Ruangan</Link>
          </nav>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
              <p className="text-sm text-slate-500">{s.label}</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border ${filter === f ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200"}`}
            >
              {f}
            </button>
          ))}
        </div>

        {error && <p role="alert" className="text-sm rounded-xl border border-red-200 bg-red-50 text-red-700 p-3">{error}</p>}

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 bg-slate-50">
              <tr>
                <th className="px-4 py-3">Pemohon</th>
                <th className="px-4 py-3">Ruangan</th>
                <th className="px-4 py-3">Jadwal</th>
                <th className="px-4 py-3">Keperluan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Tidak ada pengajuan.</td></tr>
              )}
              {shown.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="px-4 py-3"><p className="font-medium text-slate-900">{r.userName}</p><p className="text-xs text-slate-500">{r.identityNumber}</p></td>
                  <td className="px-4 py-3">{r.facilityName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.date}<br /><span className="font-mono text-xs text-slate-600">{r.startTime} – {r.endTime}</span></td>
                  <td className="px-4 py-3 max-w-xs">{r.purpose}{r.adminNote && <p className="text-xs text-slate-500 mt-1">Catatan: {r.adminNote}</p>}</td>
                  <td className="px-4 py-3"><span className={`text-xs font-medium rounded-full px-2 py-0.5 ${BADGE[r.status]}`}>{r.status}</span></td>
                  <td className="px-4 py-3">
                    {r.status === "PENDING" ? (
                      <div className="flex gap-2">
                        <button disabled={busyId === r.id} onClick={() => decide(r.id, "APPROVED")} className="rounded-lg bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 disabled:opacity-50">Setujui</button>
                        <button disabled={busyId === r.id} onClick={() => { setRejecting(r); setNote(""); }} className="rounded-lg bg-red-600 text-white text-xs font-semibold px-3 py-1.5 disabled:opacity-50">Tolak</button>
                      </div>
                    ) : (
                      <button
                        disabled={busyId === r.id}
                        onClick={() => openEditModal(r)}
                        className="rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:text-blue-600 text-slate-700 text-xs font-semibold px-3 py-1.5 whitespace-nowrap transition-colors disabled:opacity-50"
                      >
                        Edit Status
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tolak Pengajuan */}
      {rejecting && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">Tolak Pengajuan</h2>
            <p className="text-sm text-slate-600">{rejecting.userName} · {rejecting.facilityName} · {rejecting.date}</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="Alasan penolakan (wajib)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRejecting(null)} className="rounded-xl border border-slate-200 text-sm px-4 py-2">Batal</button>
              <button
                disabled={!note.trim() || busyId === rejecting.id}
                onClick={() => decide(rejecting.id, "REJECTED", note)}
                className="rounded-xl bg-red-600 text-white text-sm font-semibold px-4 py-2 disabled:opacity-50"
              >
                Tolak
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Status */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">Edit Status Pengajuan</h2>
            <p className="text-sm text-slate-600">
              {editing.userName} · {editing.facilityName} · {editing.date} ({editing.startTime}–{editing.endTime})
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Status Baru</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as Status)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Catatan Admin {editStatus === "REJECTED" ? "(Wajib)" : "(Opsional)"}
              </label>
              <textarea
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                rows={3}
                placeholder="Tambahkan alasan atau keterangan perubahan status..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-200 text-sm px-4 py-2"
              >
                Batal
              </button>
              <button
                disabled={(editStatus === "REJECTED" && !editNote.trim()) || busyId === editing.id}
                onClick={() => decide(editing.id, editStatus, editNote)}
                className="rounded-xl bg-blue-600 text-white text-sm font-semibold px-4 py-2 disabled:opacity-50"
              >
                {busyId === editing.id ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}