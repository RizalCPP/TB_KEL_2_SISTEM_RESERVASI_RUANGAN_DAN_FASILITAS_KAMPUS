import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { name, building, capacity, amenities, imageUrl, isActive } = body;

    if (!name || !building || !capacity) {
      return NextResponse.json(
        { error: "Nama, gedung, dan kapasitas wajib diisi" },
        { status: 400 }
      );
    }

    const created = await prisma.facility.create({
      data: {
        name,
        building,
        capacity: Number(capacity),
        amenities: amenities || "",
        imageUrl: imageUrl || "",
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Error create facility:", error);
    return NextResponse.json(
      { error: "Gagal menambah ruangan" },
      { status: 500 }
    );
  }
}