import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import FacilitiesClient from "./FacilitiesClient";

async function FacilitiesContent() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/rooms");
  }

  const facilities = await prisma.facility.findMany({
    orderBy: { id: "desc" },
  });

  return <FacilitiesClient initialFacilities={facilities} />;
}

export default function AdminFacilitiesPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Kelola Master Ruangan</h1>
        <Link
          href="/admin"
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          ← Kembali ke Daftar Pengajuan
        </Link>
      </div>

      <Suspense fallback={<p className="text-gray-500">Memuat data ruangan...</p>}>
        <FacilitiesContent />
      </Suspense>
    </main>
  );
}