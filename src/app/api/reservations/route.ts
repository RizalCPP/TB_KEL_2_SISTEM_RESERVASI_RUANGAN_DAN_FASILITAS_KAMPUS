import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nowWib } from "@/lib/wib";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const facilityId = Number(body.facilityId);
  const attendees = Number(body.attendees);
  const date = String(body.date ?? "");
  const startTime = String(body.startTime ?? "");
  const endTime = String(body.endTime ?? "");
  const purpose = String(body.purpose ?? "").trim();

  if (!Number.isInteger(facilityId) || !Number.isInteger(attendees) || attendees < 1) {
    return NextResponse.json({ error: "Ruangan atau jumlah peserta tidak valid." }, { status: 400 });
  }
  const reservationDate = new Date(`${date}T00:00:00.000Z`);
  // Tanggal seperti 31 Februari digeser JS ke Maret, jadi hasilnya dicocokkan lagi dengan input.
  if (
    !DATE_RE.test(date) ||
    Number.isNaN(reservationDate.getTime()) ||
    reservationDate.toISOString().slice(0, 10) !== date
  ) {
    return NextResponse.json({ error: "Tanggal tidak valid." }, { status: 400 });
  }
  if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
    return NextResponse.json({ error: "Format jam harus HH:MM." }, { status: 400 });
  }
  if (startTime >= endTime) {
    return NextResponse.json({ error: "Jam selesai harus setelah jam mulai." }, { status: 400 });
  }
  if (!purpose) {
    return NextResponse.json({ error: "Keperluan kegiatan wajib diisi." }, { status: 400 });
  }
  if (`${date} ${startTime}` < nowWib().slice(0, 16)) {
    return NextResponse.json({ error: "Waktu mulai sudah lewat. Pilih tanggal atau jam lain." }, { status: 400 });
  }

  const facility = await prisma.facility.findUnique({ where: { id: facilityId } });
  if (!facility || !facility.isActive) {
    return NextResponse.json({ error: "Ruangan tidak ditemukan atau nonaktif." }, { status: 404 });
  }
  if (attendees > facility.capacity) {
    return NextResponse.json(
      { error: `Jumlah peserta melebihi kapasitas ruangan (${facility.capacity}).` },
      { status: 400 }
    );
  }

  const { conflict, reservation } = await prisma.$transaction(async (tx) => {
    // Kunci baris ruangan supaya pengajuan serentak ke ruangan yang sama diproses bergantian.
    await tx.$queryRaw`SELECT id FROM facilities WHERE id = ${facilityId} FOR UPDATE`;

    const conflict = await tx.reservation.findFirst({
      where: {
        facilityId,
        reservationDate,
        status: { in: ["PENDING", "APPROVED"] },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
    if (conflict) return { conflict };

    const reservation = await tx.reservation.create({
      data: {
        userId: session.userId,
        facilityId,
        reservationDate,
        startTime,
        endTime,
        purpose,
        status: "PENDING",
      },
    });
    return { reservation };
  });

  if (conflict) {
    return NextResponse.json(
      {
        error: `Jadwal bentrok dengan reservasi lain (${conflict.startTime}–${conflict.endTime}). Pilih jam lain.`,
      },
      { status: 409 }
    );
  }

  return NextResponse.json(reservation, { status: 201 });
}