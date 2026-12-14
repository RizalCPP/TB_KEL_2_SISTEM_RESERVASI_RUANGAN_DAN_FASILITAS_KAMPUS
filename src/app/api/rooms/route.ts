import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rooms = await prisma.facility.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ rooms });
  } catch (error) {
    console.error("Error fetching facilities:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data ruangan." },
      { status: 500 }
    );
  }
}