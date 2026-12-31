"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Facility = {
  id: number;
  name: string;
  building: string;
  capacity: number;
  amenities: string;
  imageUrl: string | null;
  isActive: boolean;
};

const EMPTY_FORM = {
  name: "",
  building: "",
  capacity: 30,
  amenities: "",
  imageUrl: "",
  isActive: true,
};

export default function FacilitiesClient({
  initialFacilities,
}: {
  initialFacilities: Facility[];
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const filteredFacilities = initialFacilities.filter(
  (f) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.building.toLowerCase().includes(search.toLowerCase())
);

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsOpen(true);
  }

  function openEditModal(item: Facility) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      building: item.building,
      capacity: item.capacity,
      amenities: item.amenities,
      imageUrl: item.imageUrl || "",
      isActive: item.isActive,
    });
    setIsOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/facilities/${editingId}`
        : "/api/admin/facilities";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Gagal menyimpan data");
        return;
      }

      setIsOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(item: Facility) {
    const res = await fetch(`/api/admin/facilities/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) router.refresh();
  }

  async function handleDelete(id: number) {
    if (!confirm("Hapus ruangan ini?")) return;
    const res = await fetch(`/api/admin/facilities/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || "Gagal menghapus ruangan");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          placeholder="Cari nama ruangan atau gedung..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs rounded-lg border px-3 py-2 text-sm"
        />
        <button
          onClick={openAddModal}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Tambah Ruangan Baru
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-700">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">Nama Ruangan</th>
              <th className="px-4 py-3 whitespace-nowrap">Gedung</th>
              <th className="px-4 py-3 whitespace-nowrap">Kapasitas</th>
              <th className="px-4 py-3">Fasilitas</th>
              <th className="px-4 py-3 text-center whitespace-nowrap">Status</th>
              <th className="px-4 py-3 text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredFacilities.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">
                  {item.name}
                </td>
                <td className="px-4 py-3 text-gray-700">{item.building}</td>
                <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                  {item.capacity} orang
                </td>
                <td className="px-4 py-3 text-gray-600 max-w-xs">
                  {item.amenities || "-"}
                </td>
                <td className="px-4 py-3 text-center whitespace-nowrap">
                  <button
                    onClick={() => handleToggleActive(item)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      item.isActive
                        ? "bg-green-100 text-green-800 hover:bg-green-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {item.isActive ? "Aktif" : "Nonaktif"}
                  </button>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-lg"
          >
            <h2 className="text-lg font-bold">
              {editingId ? "Edit Ruangan" : "Tambah Ruangan Baru"}
            </h2>

            <input
              type="text"
              placeholder="Nama Ruangan"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Gedung (misal: Gedung A)"
              required
              value={form.building}
              onChange={(e) => setForm({ ...form, building: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Kapasitas"
              required
              min={1}
              value={form.capacity}
              onChange={(e) =>
                setForm({ ...form, capacity: Number(e.target.value) })
              }
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Fasilitas (misal: Proyektor, AC, WiFi)"
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="URL Foto (/image/aula.webp atau https://...)"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Aktifkan ruangan di katalog
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}