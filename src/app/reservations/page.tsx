import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReservationsClient from "./ReservationsClient";

async function ReservationsContent() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const reservations = await prisma.reservation.findMany({
    where: { userId: session.userId },
    include: { facility: true },
    orderBy: { createdAt: "desc" },
  });

  return <ReservationsClient initialData={reservations} />;
}

export default function ReservationsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Riwayat Reservasi Saya</h1>
      <Suspense fallback={<p className="text-gray-500">Memuat riwayat...</p>}>
        <ReservationsContent />
      </Suspense>
    </main>
  );
}