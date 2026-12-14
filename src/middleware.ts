import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token =
    request.cookies.get("session_token")?.value ||
    request.cookies.get("token")?.value;

  const isAuthPage =
    pathname.startsWith("/login") || pathname.startsWith("/register");

  const isProtectedPage =
    pathname.startsWith("/rooms") ||
    pathname.startsWith("/reservations") ||
    pathname.startsWith("/admin");

  // 1. Jika membuka /login atau /register
  if (isAuthPage) {
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        return NextResponse.redirect(
          new URL(payload.role === "ADMIN" ? "/admin" : "/rooms", request.url)
        );
      }
      // Jika token tidak valid / rusak, hapus cookie agar tidak terjadi redirect loop
      const res = NextResponse.next();
      res.cookies.delete("session_token");
      res.cookies.delete("token");
      return res;
    }
    return NextResponse.next();
  }

  // 2. Jika membuka halaman yang dilindungi tanpa token valid
  if (isProtectedPage) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    const payload = await verifyToken(token);
    if (!payload) {
      const res = NextResponse.redirect(new URL("/login", request.url));
      res.cookies.delete("session_token");
      res.cookies.delete("token");
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/rooms/:path*", "/reservations/:path*", "/admin/:path*"],
};