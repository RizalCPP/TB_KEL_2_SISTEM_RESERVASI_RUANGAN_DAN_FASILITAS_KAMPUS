// Waktu kampus "YYYY-MM-DD HH:MM:SS". toISOString() memakai UTC, jadi tanggalnya masih kemarin sampai pukul 07:00 WIB.
export const nowWib = () => new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" });
