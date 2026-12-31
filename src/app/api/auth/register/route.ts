import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { name, identityNumber, email, password } = await req.json();

    if (!name || !identityNumber || !email || !password) {
      return NextResponse.json(
        { message: "Semua kolom wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { identityNumber }],
      },
    });

    if (existingUser) {
      if (existingUser.email === email && existingUser.identityNumber === identityNumber) {
        return NextResponse.json(
          { message: `Registrasi gagal, email ${email} dan NIM/NIP ${identityNumber} sudah digunakan.` },
          { status: 409 }
        );
      }
      if (existingUser.email === email) {
        return NextResponse.json(
          { message: `Registrasi gagal, email ${email} sudah digunakan.` },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: `Registrasi gagal, NIM/NIP ${identityNumber} sudah digunakan.` },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        identityNumber,
        email,
        password: hashedPassword,
        role: "USER",
      },
    });

    return NextResponse.json(
      { message: "Registrasi berhasil! Silakan masuk." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}