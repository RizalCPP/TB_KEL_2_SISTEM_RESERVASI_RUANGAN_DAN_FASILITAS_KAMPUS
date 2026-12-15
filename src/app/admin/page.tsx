import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminClient, { type AdminReservation } from "./AdminClient";

async function AdminContent() {
  const session = await getSession();
  if (session?.role !== "ADMIN") redirect("/rooms");

  const rows = await prisma.reservation.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, identityNumber: true } }, facility: { select: { name: true } } },
  });

  const reservations: AdminReservation[] = rows.map((r) => ({
    id: r.id,
    userName: r.user.name,
    identityNumber: r.user.identityNumber,
    facilityName: r.facility.name,
    date: r.reservationDate.toISOString().slice(0, 10),
    startTime: r.startTime,
    endTime: r.endTime,
    purpose: r.purpose,
    status: r.status,
    adminNote: r.adminNote,
  }));

  return <AdminClient reservations={reservations} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
