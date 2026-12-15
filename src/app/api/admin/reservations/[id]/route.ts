import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const { status } = body;
  const adminNote = (body.adminNote ?? "").trim();
  if (status !== "APPROVED" && status !== "REJECTED") {
    return NextResponse.json({ error: "Status harus APPROVED atau REJECTED." }, { status: 400 });
  }
  if (status === "REJECTED" && !adminNote) {
    return NextResponse.json({ error: "Catatan penolakan wajib diisi." }, { status: 400 });
  }

  // updateMany + status PENDING di where: cegah menimpa reservasi yang baru dibatalkan user.
  const result = await prisma.reservation.updateMany({
    where: { id: reservationId, status: "PENDING" },
    data: { status, adminNote: adminNote || null },
  });
  if (result.count === 0) {
    const exists = await prisma.reservation.findUnique({ where: { id: reservationId } });
    return NextResponse.json(
      { error: exists ? "Reservasi sudah tidak berstatus PENDING." : "Reservasi tidak ditemukan." },
      { status: exists ? 409 : 404 }
    );
  }

  return NextResponse.json({ id: reservationId, status, adminNote: adminNote || null });
}
