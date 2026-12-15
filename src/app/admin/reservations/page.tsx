import { redirect } from "next/navigation";

// Navbar menaut ke /admin/reservations; daftar pengajuan ada di /admin.
export default function AdminReservationsPage() {
  redirect("/admin");
}
