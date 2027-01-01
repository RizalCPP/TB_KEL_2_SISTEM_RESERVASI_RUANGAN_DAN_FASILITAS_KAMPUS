import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUSES = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"] as const;
type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const reservationId = Number(id);
  if (!Number.isInteger(reservationId)) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  let body: { status?: string; adminNote?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const status = body.status as AllowedStatus | undefined;
  const adminNote = (body.adminNote ?? "").trim();

  if (!status || !ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: "Status harus PENDING, APPROVED, REJECTED, atau CANCELLED." },
      { status: 400 }
    );
  }
  if (status === "REJECTED" && !adminNote) {
    return NextResponse.json(
      { error: "Catatan penolakan wajib diisi." },
      { status: 400 }
    );
  }

  const existing = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Reservasi tidak ditemukan." },
      { status: 404 }
    );
  }

  // Jika diaktifkan kembali ke APPROVED atau PENDING, pastikan tidak bentrok jadwal lain
  if (
    (status === "APPROVED" || status === "PENDING") &&
    existing.status !== "APPROVED" &&
    existing.status !== "PENDING"
  ) {
    const conflict = await prisma.reservation.findFirst({
      where: {
        id: { not: reservationId },
        facilityId: existing.facilityId,
        reservationDate: existing.reservationDate,
        status: { in: ["PENDING", "APPROVED"] },
        startTime: { lt: existing.endTime },
        endTime: { gt: existing.startTime },
      },
    });
    if (conflict) {
      return NextResponse.json(
        {
          error: `Tidak dapat mengubah status karena jadwal bentrok dengan reservasi lain (${conflict.startTime}–${conflict.endTime}).`,
        },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.reservation.update({
    where: { id: reservationId },
    data: {
      status,
      adminNote: adminNote || null,
    },
  });

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    adminNote: updated.adminNote,
  });
}