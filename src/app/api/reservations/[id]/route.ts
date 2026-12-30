import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Anda harus login terlebih dahulu." },
      { status: 401 }
    );
  }

  const { id } = await params;
  const reservationId = Number(id);
  if (!Number.isInteger(reservationId) || reservationId <= 0) {
    return NextResponse.json(
      { error: "ID reservasi tidak valid." },
      { status: 400 }
    );
  }

  const existing = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });

  if (!existing || existing.userId !== session.userId) {
    return NextResponse.json(
      { error: "Reservasi tidak ditemukan." },
      { status: 404 }
    );
  }

  if (existing.status !== "PENDING") {
    return NextResponse.json(
      { error: "Hanya reservasi berstatus PENDING yang dapat dibatalkan." },
      { status: 400 }
    );
  }

  const updated = await prisma.reservation.update({
    where: { id: reservationId },
    data: { status: "CANCELLED" },
  });

  return NextResponse.json({ id: updated.id, status: updated.status });
}