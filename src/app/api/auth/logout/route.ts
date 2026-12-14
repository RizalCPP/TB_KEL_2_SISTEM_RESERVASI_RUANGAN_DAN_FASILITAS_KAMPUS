import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ message: "Logout berhasil" });
  response.cookies.delete("session_token");
  response.cookies.delete("token");
  return response;
}