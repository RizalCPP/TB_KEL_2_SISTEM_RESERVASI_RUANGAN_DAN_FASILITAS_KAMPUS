"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ReservationItem = {
  id: number;
  purpose: string;
  date?: string | Date;
  startTime: string | Date;
  endTime: string | Date;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  adminNote?: string | null; // sesuaikan jika di schema bernama rejectionReason
  facility: {
    name: string;
    building: string;
  };
};

const TABS = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"] as const;

const STATUS_BADGE: Record<ReservationItem["status"], string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-300",
  APPROVED: "bg-green-100 text-green-800 border-green-300",
  REJECTED: "bg-red-100 text-red-800 border-red-300",
  CANCELLED: "bg-gray-100 text-gray-700 border-gray-300",
};

export default function ReservationsClient({
  initialData,
}: {
  initialData: ReservationItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("ALL");
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const filtered =
    activeTab === "ALL"
      ? initialData
      : initialData.filter((item) => item.status === activeTab);

  async function handleCancel(id: number) {
    if (!confirm("Yakin ingin membatalkan pengajuan ini?")) return;
    setLoadingId(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, { method: "PATCH" });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Gagal membatalkan pengajuan");
        return;
      }
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {tab === "ALL" ? "Semua" : tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border p-6 text-center text-gray-500">
          Belum ada riwayat reservasi pada status ini.
        </p>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">
                    {item.facility.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {item.facility.building} •{" "}
                    {new Date(item.startTime).toLocaleString("id-ID")} –{" "}
                    {new Date(item.endTime).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="mt-2 text-sm text-gray-700">
                    Keperluan: {item.purpose}
                  </p>
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    STATUS_BADGE[item.status]
                  }`}
                >
                  {item.status}
                </span>
              </div>

              {item.status === "REJECTED" && item.adminNote && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  <strong>Catatan Penolakan Admin:</strong> {item.adminNote}
                </div>
              )}

              {item.status === "PENDING" && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => handleCancel(item.id)}
                    disabled={loadingId === item.id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {loadingId === item.id
                      ? "Membatalkan..."
                      : "Batalkan Pengajuan"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}