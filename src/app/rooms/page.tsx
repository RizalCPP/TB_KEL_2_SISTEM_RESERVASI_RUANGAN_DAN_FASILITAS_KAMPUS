import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import RoomsClient from "./RoomsClient";

async function RoomsContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const facilities = await prisma.facility.findMany({
    orderBy: { name: "asc" },
  });

  return <RoomsClient initialRooms={facilities} userName={session.name} />;
}

export default function RoomsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-medium text-slate-500">
              Memuat katalog ruangan...
            </p>
          </div>
        </div>
      }
    >
      <RoomsContent />
    </Suspense>
  );
}