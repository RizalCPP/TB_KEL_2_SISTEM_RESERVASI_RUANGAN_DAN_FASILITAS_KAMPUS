"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Building2,
  UserCheck,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Email atau password salah.");
        setLoading(false);
        return;
      }

      const targetPath = data.user?.role === "ADMIN" ? "/admin" : "/rooms";
      window.location.href = targetPath;
    } catch (err) {
      console.error("Login submit error:", err);
      setError("Terjadi kesalahan jaringan atau server tidak merespons.");
      setLoading(false);
    }
  };

  const fillDemoAccount = (role: "USER" | "ADMIN") => {
    setError("");
    if (role === "USER") {
      setEmail("rizal@mhs.kampus.ac.id");
      setPassword("password123");
    } else {
      setEmail("admin@kampus.ac.id");
      setPassword("password123");
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Kolom Kiri: Form Login */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-14 lg:px-20 py-10">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-blue-600 bg-blue-50 px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Portal Reservasi Kampus
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Ruang Kampus dalam{" "}
              <span className="font-serif italic font-normal text-blue-600">
                genggaman.
              </span>
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Masuk untuk mengecek ketersediaan ruang kelas, auditorium, dan
              laboratorium secara real-time.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-medium px-4 py-3 rounded-2xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Email Kampus
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@mhs.kampus.ac.id"
                  className="w-full pl-11 pr-4 py-3 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm pl-6 pr-2.5 py-2.5 rounded-full shadow-lg shadow-blue-600/25 flex items-center justify-between transition-all cursor-pointer disabled:cursor-not-allowed group"
            >
              <span>{loading ? "Memproses..." : "Masuk ke Sistem"}</span>
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </form>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Akun Demo (Klik untuk Isi Otomatis)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount("USER")}
                className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-200 hover:border-blue-200 py-2 px-3 rounded-full transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                Isi Akun User
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount("ADMIN")}
                className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-200 hover:border-blue-200 py-2 px-3 rounded-full transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                Isi Akun Admin
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Belum memiliki akun mahasiswa/dosen?{" "}
              <Link
                href="/register"
                className="font-bold text-blue-600 hover:underline"
              >
                Daftar Sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Kolom Kanan: Visual Kampus */}
      <div className="hidden lg:block lg:w-1/2 p-5">
        <div className="relative w-full h-full rounded-[2.5rem] rounded-tl-[6rem] overflow-hidden shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=80"
            alt="Gedung Kampus"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-slate-950/75 via-slate-900/20 to-transparent" />

          <div className="absolute bottom-8 left-8 right-8 bg-white/95 backdrop-blur-md p-5 rounded-3xl shadow-xl border border-white/40 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Sistem Reservasi Terintegrasi
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Bebas bentrok jadwal, transparan, dan terpantau langsung oleh
                bagian sarana prasarana kampus.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}