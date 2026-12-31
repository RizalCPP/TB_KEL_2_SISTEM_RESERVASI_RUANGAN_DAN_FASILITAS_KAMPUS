"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, LogOut, CalendarCheck2, DoorOpen } from "lucide-react";
import type { SessionPayload } from "@/lib/auth";

export default function Navbar({ session }: { session: SessionPayload | null }) {
  const pathname = usePathname();
  const router = useRouter();

  if (
    !session ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.endsWith("/print")
  ) {
    return null;
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isActive = (path: string) => pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 py-3.5 flex items-center justify-between">
        {/* Logo Brand */}
        <Link
          href={session.role === "ADMIN" ? "/admin/reservations" : "/rooms"}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-lg tracking-tight text-slate-900 block">
              SiRuang<span className="text-blue-600">.id</span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Reservasi Kampus
            </span>
          </div>
        </Link>

        {/* Menu Navigasi Tengah (Indikator titik biru ala referensi) */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {session.role === "USER" ? (
            <>
              <Link
                href="/rooms"
                className={`relative py-1 transition-colors flex items-center gap-1.5 ${
                  isActive("/rooms")
                    ? "text-slate-900 font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <DoorOpen className="w-4 h-4 text-blue-600" />
                Katalog Ruangan
                {isActive("/rooms") && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-600" />
                )}
              </Link>

              <Link
                href="/reservations"
                className={`relative py-1 transition-colors flex items-center gap-1.5 ${
                  isActive("/reservations")
                    ? "text-slate-900 font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <CalendarCheck2 className="w-4 h-4 text-blue-600" />
                Reservasi Saya
                {isActive("/reservations") && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-600" />
                )}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/admin/reservations"
                className={`relative py-1 transition-colors ${
                  isActive("/admin/reservations")
                    ? "text-slate-900 font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Kelola Pengajuan
                {isActive("/admin/reservations") && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-600" />
                )}
              </Link>
              <Link
                href="/admin/facilities"
                className={`relative py-1 transition-colors ${
                  isActive("/admin/facilities")
                    ? "text-slate-900 font-semibold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Kelola Ruangan
                {isActive("/admin/facilities") && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-600" />
                )}
              </Link>
            </>
          )}
        </nav>

        {/* Profil & Tombol Keluar */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 rounded-full pl-3 pr-1.5 py-1">
            <div className="text-right leading-tight">
              <p className="text-xs font-semibold text-slate-800">{session.name}</p>
              <p className="text-[10px] text-slate-500">{session.identityNumber}</p>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white">
              {session.role}
            </span>
          </div>

          <button
            onClick={handleLogout}
            title="Keluar dari akun"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 bg-white hover:bg-red-50 px-3.5 py-2 rounded-full border border-slate-200 hover:border-red-200 transition-all shadow-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Navigasi Mobile */}
      {session.role === "USER" && (
        <div className="flex md:hidden border-t border-slate-100 bg-white px-4 py-2 gap-2">
          <Link
            href="/rooms"
            className={`flex-1 text-center py-1.5 rounded-full text-xs font-semibold ${
              isActive("/rooms") ? "bg-blue-600 text-white" : "text-slate-600 bg-slate-50"
            }`}
          >
            Katalog Ruangan
          </Link>
          <Link
            href="/reservations"
            className={`flex-1 text-center py-1.5 rounded-full text-xs font-semibold ${
              isActive("/reservations") ? "bg-blue-600 text-white" : "text-slate-600 bg-slate-50"
            }`}
          >
            Reservasi Saya
          </Link>
        </div>
      )}
    </header>
  );
}