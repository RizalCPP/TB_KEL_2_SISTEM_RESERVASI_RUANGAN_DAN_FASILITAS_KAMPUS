import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const facilities = await prisma.facility.findMany({
      orderBy: { id: "desc" },
    });

    return NextResponse.json(facilities);
  } catch (error) {
    console.error("Error get facilities:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data ruangan" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { name, building, capacity, amenities, imageUrl, isActive } = body;

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedBuilding = typeof building === "string" ? building.trim() : "";
    const parsedCapacity = Number(capacity);

    if (!trimmedName || !trimmedBuilding || capacity === undefined || capacity === "") {
      return NextResponse.json(
        { error: "Nama, gedung, dan kapasitas wajib diisi" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0) {
      return NextResponse.json(
        { error: "Kapasitas harus berupa bilangan bulat lebih dari 0" },
        { status: 400 }
      );
    }

    const created = await prisma.facility.create({
      data: {
        name: trimmedName,
        building: trimmedBuilding,
        capacity: parsedCapacity,
        amenities: typeof amenities === "string" ? amenities.trim() : "",
        imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : "",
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