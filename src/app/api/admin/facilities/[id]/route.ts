import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const facilityId = Number(id);
    const body = await req.json();

    const updated = await prisma.facility.update({
      where: { id: facilityId },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.building !== undefined && { building: body.building }),
        ...(body.capacity !== undefined && { capacity: Number(body.capacity) }),
        ...(body.amenities !== undefined && { amenities: body.amenities }),
        ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
        ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error update facility:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui ruangan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const facilityId = Number(id);

    const relatedCount = await prisma.reservation.count({
      where: { facilityId },
    });

    if (relatedCount > 0) {
      await prisma.facility.update({
        where: { id: facilityId },
        data: { isActive: false },
      });
      return NextResponse.json({
        message: "Ruangan memiliki riwayat reservasi, status diubah menjadi Nonaktif.",
      });
    }

    await prisma.facility.delete({
      where: { id: facilityId },
    });

    return NextResponse.json({ message: "Ruangan berhasil dihapus" });
  } catch (error) {
    console.error("Error delete facility:", error);
    return NextResponse.json(
      { error: "Gagal menghapus ruangan" },
      { status: 500 }
    );
  }
}