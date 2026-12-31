"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { nowWib } from "@/lib/wib";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export default function BookingForm({
  facilityId,
  capacity,
  disabled,
}: {
  facilityId: number;
  capacity: number;
  disabled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error" | "conflict"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, facilityId }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setMessage({ type: "ok", text: "Pengajuan terkirim dengan status PENDING. Pantau di halaman Riwayat." });
        form.reset();
        router.refresh();
      } else {
        setMessage({ type: res.status === 409 ? "conflict" : "error", text: json.error ?? "Gagal mengirim pengajuan." });
      }
    } catch {
      setMessage({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setLoading(false);
    }
  }

  const today = nowWib().slice(0, 10);
  const msgCls = {
    ok: "bg-emerald-50 text-emerald-700 border-emerald-200",
    error: "bg-red-50 text-red-700 border-red-200",
    conflict: "bg-amber-50 text-amber-800 border-amber-300",
  };

  return (
    <form onSubmit={onSubmit} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold text-slate-900">Ajukan Peminjaman</h2>
      {disabled && (
        <p className="text-sm rounded-xl border border-red-200 bg-red-50 text-red-700 p-3">Ruangan ini sedang nonaktif.</p>
      )}
      <label className="block text-sm font-medium text-slate-700">
        Tanggal
        <input type="date" name="date" min={today} required className={`${inputCls} mt-1`} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium text-slate-700">
          Jam Mulai
          <input type="time" name="startTime" required className={`${inputCls} mt-1`} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Jam Selesai
          <input type="time" name="endTime" required className={`${inputCls} mt-1`} />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        Jumlah Peserta (maks. {capacity})
        <input type="number" name="attendees" min={1} max={capacity} required className={`${inputCls} mt-1`} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Keperluan Kegiatan
        <textarea name="purpose" rows={3} required className={`${inputCls} mt-1`} />
      </label>
      {message && (
        <p role="alert" className={`text-sm rounded-xl border p-3 ${msgCls[message.type]}`}>
          {message.type === "conflict" && <strong>Jadwal bentrok. </strong>}
          {message.text}
        </p>
      )}
      <button
        type="submit"
        disabled={loading || disabled}
        className="w-full rounded-xl bg-blue-600 text-white text-sm font-semibold py-2.5 hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Mengirim..." : "Kirim Pengajuan"}
      </button>
    </form>
  );
}
