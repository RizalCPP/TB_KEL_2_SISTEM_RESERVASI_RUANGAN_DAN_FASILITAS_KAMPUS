import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma"; // sesuaikan jika path-nya @/lib/db

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const reservationId = Number(id);
    if (Number.isNaN(reservationId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
    });

    if (!reservation) {
      return NextResponse.json(
        { error: "Reservasi tidak ditemukan" },
        { status: 404 }
      );
    }

    if (reservation.userId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (reservation.status !== "PENDING") {
      return NextResponse.json(
        { error: "Hanya pengajuan PENDING yang bisa dibatalkan" },
        { status: 400 }
      );
    }

    const updated = await prisma.reservation.update({
      where: { id: reservationId },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error cancel reservation:", error);
    return NextResponse.json(
      { error: "Gagal membatalkan pengajuan" },
      { status: 500 }
    );
  }
}