import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Users, CheckCircle2, CalendarClock } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nowWib } from "@/lib/wib";
import BookingForm from "./BookingForm";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80";

const fmtDate = (d: Date) =>
  d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

async function RoomDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const facilityId = Number(id);
  if (!Number.isInteger(facilityId)) notFound();

  const session = await getSession();
  if (!session) redirect("/login");

  const today = new Date(nowWib().slice(0, 10) + "T00:00:00.000Z");
  const facility = await prisma.facility.findUnique({
    where: { id: facilityId },
    include: {
      reservations: {
        where: { status: { in: ["PENDING", "APPROVED"] }, reservationDate: { gte: today } },
        orderBy: [{ reservationDate: "asc" }, { startTime: "asc" }],
      },
    },
  });
  if (!facility) notFound();

  const byDate = new Map<string, typeof facility.reservations>();
  for (const r of facility.reservations) {
    const key = r.reservationDate.toISOString().slice(0, 10);
    byDate.set(key, [...(byDate.get(key) ?? []), r]);
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-5">
          <ArrowLeft className="w-4 h-4" /> Kembali ke katalog
        </Link>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={facility.imageUrl || FALLBACK_IMAGE} alt={facility.name} className="w-full h-64 object-cover" />
              <div className="p-6 space-y-4">
                <h1 className="text-2xl font-bold text-slate-900">{facility.name}</h1>
                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-blue-600" />{facility.building}</span>
                  <span className="inline-flex items-center gap-1.5"><Users className="w-4 h-4 text-blue-600" />Kapasitas {facility.capacity} orang</span>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 mb-2">Fasilitas</h2>
                  <ul className="flex flex-wrap gap-2">
                    {facility.amenities.split(",").map((a) => (
                      <li key={a} className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 rounded-full px-3 py-1">
                        <CheckCircle2 className="w-3 h-3" />{a.trim()}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 mb-1">
                <CalendarClock className="w-5 h-5 text-blue-600" /> Jadwal Terpakai
              </h2>
              <p className="text-xs text-slate-500 mb-4">Pengajuan berstatus menunggu atau disetujui. Pilih jam di luar slot ini.</p>
              {byDate.size === 0 ? (
                <p className="text-sm text-slate-500">Belum ada jadwal terpakai. Semua slot kosong.</p>
              ) : (
                <div className="space-y-4">
                  {[...byDate.entries()].map(([key, items]) => (
                    <div key={key}>
                      <p className="text-sm font-medium text-slate-800 mb-2">{fmtDate(items[0].reservationDate)}</p>
                      <ul className="space-y-1.5">
                        {items.map((r) => (
                          <li key={r.id} className="flex items-center justify-between text-sm rounded-xl bg-slate-50 px-3 py-2">
                            <span className="font-mono text-slate-700">{r.startTime} – {r.endTime}</span>
                            <span className={`text-xs font-medium rounded-full px-2 py-0.5 ${r.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                              {r.status === "APPROVED" ? "Disetujui" : "Menunggu"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <BookingForm facilityId={facility.id} capacity={facility.capacity} disabled={!facility.isActive} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RoomDetail params={params} />
    </Suspense>
  );
}
