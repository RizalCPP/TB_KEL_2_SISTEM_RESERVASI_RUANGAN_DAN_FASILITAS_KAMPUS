import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReservationsClient, { type MyReservation } from "./ReservationsClient";

async function ReservationsContent() {
  const session = await getSession();
  if (!session) redirect("/login");

  const rows = await prisma.reservation.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    include: { facility: { select: { name: true } } },
  });

  const reservations: MyReservation[] = rows.map((r) => ({
    id: r.id,
    facilityName: r.facility.name,
    date: r.reservationDate.toISOString().slice(0, 10),
    startTime: r.startTime,
    endTime: r.endTime,
    purpose: r.purpose,
    status: r.status,
    adminNote: r.adminNote,
  }));

  return <ReservationsClient reservations={reservations} />;
}

export default function ReservationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ReservationsContent />
    </Suspense>
  );
}