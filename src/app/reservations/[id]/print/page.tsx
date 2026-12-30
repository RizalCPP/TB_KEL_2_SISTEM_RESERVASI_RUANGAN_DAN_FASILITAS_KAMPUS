import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PrintButton from "./PrintButton";

const STATUS_LABEL: Record<string, { text: string; style: string }> = {
  PENDING: {
    text: "MENUNGGU PERSETUJUAN",
    style: "bg-amber-100 text-amber-800 border-amber-300",
  },
  APPROVED: {
    text: "DISETUJUI",
    style: "bg-emerald-100 text-emerald-800 border-emerald-300",
  },
  REJECTED: {
    text: "DITOLAK",
    style: "bg-red-100 text-red-800 border-red-300",
  },
  CANCELLED: {
    text: "DIBATALKAN",
    style: "bg-slate-100 text-slate-700 border-slate-300",
  },
};

async function PrintReservationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { id } = await params;
  const reservationId = Number(id);
  if (!Number.isInteger(reservationId) || reservationId <= 0) {
    notFound();
  }

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: {
      facility: true,
      user: true,
    },
  });

  if (!reservation) {
    notFound();
  }

  if (reservation.userId !== session.userId && session.role !== "ADMIN") {
    notFound();
  }

  const formattedDate = reservation.reservationDate.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const badge = STATUS_LABEL[reservation.status] ?? {
    text: reservation.status,
    style: "bg-slate-100 text-slate-700 border-slate-300",
  };

  return (
    <main className="min-h-screen bg-slate-100 py-8 px-4 print:bg-white print:p-0">
      <div className="mx-auto max-w-2xl">
        <PrintButton />

        <article className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:rounded-none print:border-0 print:p-6 print:shadow-none">
          <header className="flex items-start justify-between border-b-2 border-slate-800 pb-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                SiRuang<span className="text-blue-600">.id</span>
              </h1>
              <p className="text-sm text-slate-500">
                Bukti Resmi Reservasi Ruangan &amp; Fasilitas Kampus
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                No. Reservasi
              </p>
              <p className="text-lg font-bold text-slate-900">
                #SR-{String(reservation.id).padStart(4, "0")}
              </p>
            </div>
          </header>

          <div className="my-6 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">
              Status Pengajuan:
            </span>
            <span
              className={`inline-block rounded-full border px-3 py-1 text-xs font-bold tracking-wide ${badge.style}`}
            >
              {badge.text}
            </span>
          </div>

          <section className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-5 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Nama Peminjam</span>
              <span className="col-span-2 font-semibold text-slate-900">
                {reservation.user.name}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Ruangan / Fasilitas</span>
              <span className="col-span-2 font-semibold text-slate-900">
                {reservation.facility.name}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Lokasi</span>
              <span className="col-span-2 text-slate-800">
                {reservation.facility.building}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Tanggal</span>
              <span className="col-span-2 font-medium text-slate-900">
                {formattedDate}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Waktu</span>
              <span className="col-span-2 font-medium text-slate-900">
                {reservation.startTime} – {reservation.endTime} WIB
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-slate-200 pt-3">
              <span className="text-slate-500">Keperluan Kegiatan</span>
              <span className="col-span-2 text-slate-900">
                {reservation.purpose}
              </span>
            </div>
            {reservation.adminNote && (
              <div className="grid grid-cols-3 gap-2 border-t border-slate-200 pt-3">
                <span className="text-slate-500">Catatan Admin</span>
                <span className="col-span-2 font-medium text-blue-700">
                  {reservation.adminNote}
                </span>
              </div>
            )}
          </section>

          <footer className="mt-10 flex items-end justify-between text-xs text-slate-500">
            <div>
              <p>Dicetak pada: {new Date().toLocaleDateString("id-ID")}</p>
              <p className="mt-1">
                *Harap tunjukkan bukti ini saat pengambilan kunci ruangan.
              </p>
            </div>
            <div className="text-center">
              <p className="mb-12">Pengelola Sarana &amp; Prasarana</p>
              <div className="w-40 border-b border-slate-400" />
              <p className="mt-1 font-medium text-slate-700">Admin SiRuang.id</p>
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
}

export default function PrintReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Memuat bukti reservasi...
        </div>
      }
    >
      <PrintReservationContent params={params} />
    </Suspense>
  );
}