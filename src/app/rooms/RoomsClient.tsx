"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Users,
  Sparkles,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import { Spotlight } from "@/components/aceternity/Spotlight";
import { AnimatedCard } from "@/components/aceternity/AnimatedCard";

export interface RoomItem {
  id: number;
  name: string;
  building: string;
  capacity: number;
  amenities: string;
  imageUrl: string | null;
  isActive: boolean;
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
];

export default function RoomsClient({
  initialRooms,
  userName,
}: {
  initialRooms: RoomItem[];
  userName: string;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBuilding, setSelectedBuilding] = useState("ALL");
  const [minCapacity, setMinCapacity] = useState<number>(0);

  const buildings = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of initialRooms) {
      const normalizedKey = r.building.trim().toLowerCase();
      if (!map.has(normalizedKey)) {
        const label = r.building
          .trim()
          .replace(/\b\w/g, (char) => char.toUpperCase());
        map.set(normalizedKey, label);
      }
    }
    return Array.from(map.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [initialRooms]);

  const filteredRooms = useMemo(() => {
    return initialRooms.filter((room) => {
      const matchSearch =
        room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.amenities.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.building.toLowerCase().includes(searchQuery.toLowerCase());

      const matchBuilding =
        selectedBuilding === "ALL" ||
        room.building.trim().toLowerCase() === selectedBuilding;

      const matchCapacity = room.capacity >= minCapacity;

      return matchSearch && matchBuilding && matchCapacity;
    });
  }, [initialRooms, searchQuery, selectedBuilding, minCapacity]);

  const availableCount = initialRooms.filter((r) => r.isActive).length;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* HERO SECTION */}
      <section className="relative bg-white overflow-hidden pt-8 pb-24 lg:pt-12 lg:pb-28 border-b border-slate-100">
        <Spotlight className="-top-40 -left-20 opacity-45" fill="#93c5fd" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-blue-600 bg-blue-50 px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Halo, {userName}
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Temukan Ruang{" "}
              <span className="font-serif italic font-normal text-blue-600 block sm:inline">
                Kegiatanmu.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-500 max-w-lg leading-relaxed">
              Jelajahi daftar ruang kelas, auditorium, dan laboratorium kampus yang siap digunakan. Pilih ruangan, cek jadwal terpakai, dan ajukan peminjaman dalam hitungan detik.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href="#katalog-ruangan"
                className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm pl-6 pr-2.5 py-2.5 rounded-full shadow-lg shadow-blue-600/25 transition-all group"
              >
                <span>Mulai Eksplorasi</span>
                <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </a>

              <Link
                href="/reservations"
                className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-blue-200 transition-colors"
              >
                Cek Status Pengajuan →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative h-75 sm:h-90 w-full rounded-[2rem] rounded-tl-[5.5rem] overflow-hidden shadow-2xl shadow-slate-200/80 border-4 border-white">
              <img
                src="/images/kampus-itg.jpeg"
                alt="Fasilitas Gedung Kampus"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-900/55 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-5 right-4 sm:right-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold text-slate-900">
                    {availableCount} Ruangan
                  </span>
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">
                    Siap Pakai
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Tersebar di {buildings.length} Gedung Kampus
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING SEARCH & FILTER BAR */}
      <section
        id="katalog-ruangan"
        className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 -mt-10"
      >
        <div className="bg-white rounded-3xl lg:rounded-full p-3 lg:pl-6 shadow-xl shadow-slate-200/70 border border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 flex items-center gap-3 px-2 py-1.5 border-b md:border-b-0 md:border-r border-slate-100">
            <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <div className="w-full">
              <label className="block text-[11px] font-bold text-slate-800">
                Cari Ruangan / Fasilitas
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Aula, Lab Komputer, Proyektor..."
                className="w-full text-xs text-slate-600 placeholder:text-slate-400 focus:outline-none bg-transparent mt-0.5"
              />
            </div>
          </div>

          <div className="md:col-span-4 flex items-center gap-3 px-2 py-1.5 border-b md:border-b-0 md:border-r border-slate-100">
            <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="w-full">
              <label className="block text-[11px] font-bold text-slate-800">
                Lokasi Gedung
              </label>
              <select
                value={selectedBuilding}
                onChange={(e) => setSelectedBuilding(e.target.value)}
                className="w-full text-xs text-slate-600 focus:outline-none bg-transparent mt-0.5 cursor-pointer"
              >
                <option value="ALL">Semua Gedung Kampus</option>
                {buildings.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-3 flex items-center justify-between gap-2 pl-2 pr-1 py-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-800">
                  Min. Kapasitas
                </label>
                <select
                  value={minCapacity}
                  onChange={(e) => setMinCapacity(Number(e.target.value))}
                  className="text-xs text-slate-600 focus:outline-none bg-transparent mt-0.5 cursor-pointer"
                >
                  <option value={0}>Semua Ukuran</option>
                  <option value={20}>20+ Orang</option>
                  <option value={40}>40+ Orang</option>
                  <option value={100}>100+ Orang</option>
                </select>
              </div>
            </div>

            {(searchQuery || selectedBuilding !== "ALL" || minCapacity > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedBuilding("ALL");
                  setMinCapacity(0);
                }}
                title="Reset Filter"
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 flex items-center justify-center text-xs font-bold transition-colors shrink-0"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* DAFTAR KARTU RUANGAN */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Katalog Fasilitas
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Ruangan{" "}
              <span className="font-serif italic font-normal text-blue-600">
                Tersedia
              </span>
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-slate-500 bg-white px-3.5 py-2 rounded-full border border-slate-200/80">
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
            Menampilkan <strong className="text-slate-800">{filteredRooms.length}</strong> dari {initialRooms.length} ruangan
          </div>
        </div>

        {filteredRooms.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-xs">
            <p className="text-base font-bold text-slate-800">
              Ruangan tidak ditemukan
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Coba ubah kata kunci pencarian, lokasi gedung, atau batas kapasitas minimum.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room, index) => {
              const photo =
                room.imageUrl &&
                (room.imageUrl.startsWith("http") ||
                  room.imageUrl.startsWith("/"))
                  ? room.imageUrl
                  : FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];

              const facilityTags = room.amenities
                .split(",")
                .map((f) => f.trim())
                .filter(Boolean)
                .slice(0, 3);

              return (
                <AnimatedCard
                  key={room.id}
                  className="bg-white rounded-[1.75rem] border border-slate-100 overflow-hidden shadow-md shadow-slate-200/40 flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                      <img
                        src={photo}
                        alt={room.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent" />

                      <div className="absolute top-3.5 left-3.5">
                        {room.isActive ? (
                          <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-md text-emerald-700 text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            Tersedia
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-slate-900/85 backdrop-blur-md text-slate-200 text-[11px] font-bold px-3 py-1 rounded-full">
                            Nonaktif / Perbaikan
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3.5 right-3.5 bg-white/95 backdrop-blur-md text-slate-900 text-xs font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        {room.capacity} Org
                      </div>

                      <div className="absolute bottom-3.5 left-3.5 text-white">
                        <p className="text-[11px] font-medium text-white/90 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-sky-300" />
                          {room.building}
                        </p>
                      </div>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {room.name}
                      </h3>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {facilityTags.map((tag, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200/70 px-2.5 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-1">
                    {room.isActive ? (
                      <Link
                        href={`/rooms/${room.id}`}
                        className="w-full py-2.5 px-4 rounded-full bg-slate-900 group-hover:bg-blue-600 text-white text-xs font-semibold flex items-center justify-between transition-colors"
                      >
                        <span>Cek Jadwal & Ajukan</span>
                        <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="w-full py-2.5 px-4 rounded-full bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed text-center"
                      >
                        Tidak Dapat Dipinjam
                      </button>
                    )}
                  </div>
                </AnimatedCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}