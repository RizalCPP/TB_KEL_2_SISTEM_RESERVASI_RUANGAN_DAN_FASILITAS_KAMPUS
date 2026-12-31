import { PrismaClient, Role, ReservationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai proses seeding database...");

  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@kampus.ac.id" },
    update: {},
    create: {
      name: "Budi Santoso (Admin Sarpras)",
      identityNumber: "NIP198501012010",
      email: "admin@kampus.ac.id",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const mahasiswa = await prisma.user.upsert({
    where: { email: "rizal@mhs.kampus.ac.id" },
    update: {},
    create: {
      name: "Rizal Septiazi",
      identityNumber: "2406034",
      email: "rizal@mhs.kampus.ac.id",
      password: hashedPassword,
      role: Role.USER,
    },
  });

  const dosen = await prisma.user.upsert({
    where: { email: "siti.aminah@kampus.ac.id" },
    update: {},
    create: {
      name: "Dr. Siti Aminah, M.Kom.",
      identityNumber: "NIDN0412088801",
      email: "siti.aminah@kampus.ac.id",
      password: hashedPassword,
      role: Role.USER,
    },
  });

  const facilitiesData = [
    {
      name: "Aula Utama Gedung Rektorat",
      building: "Gedung Rektorat Lt. 3",
      capacity: 300,
      amenities: "Panggung Utama, Sound System Full, 2 Proyektor Layar Lebar, AC Sentral, Wi-Fi",
      imageUrl: "/images/aula-gedung.webp", // sesuaikan nama file & ekstensinya di public/images
      isActive: true,
    },
    {
      name: "Lab Rekayasa Perangkat Lunak (RPL)",
      building: "Gedung Teknik Informatika Lt. 2",
      capacity: 40,
      amenities: "40 Unit PC Core i7, Smart TV 75 Inch, Papan Tulis Kaca, AC, LAN & Wi-Fi",
      imageUrl: "/images/lab-komputer.webp", // sesuaikan nama file & ekstensinya di public/images
      isActive: true,
    },
    {
      name: "Ruang Seminar Pascasarjana",
      building: "Gedung B Lt. 1",
      capacity: 80,
      amenities: "Kursi Teater, Proyektor, Mikrofon Wireless (2 unit), AC",
      imageUrl: "/images/ruang-pascasarjana.webp", // sesuaikan nama file & ekstensinya di public/images
      isActive: true,
    },
    {
      name: "Ruang Kelas Teori B-204",
      building: "Gedung B Lt. 2",
      capacity: 45,
      amenities: "Proyektor, Whiteboard, Kipas Angin & AC, Stop Kontak Tiap Baris",
      imageUrl: "/images/ruang-kelas.webp", // sesuaikan nama file & ekstensinya di public/images
      isActive: true,
    },
    {
      name: "Lapangan Futsal & Basket Indoor",
      building: "Gedung Student Center",
      capacity: 150,
      amenities: "Papan Skor Digital, Sound System Lapangan, Ruang Ganti, Tribun Penonton",
      imageUrl: "/images/lapangan-futsal.webp", // sesuaikan nama file & ekstensinya di public/images
      isActive: true,
    },
  ];

  await prisma.reservation.deleteMany();
  await prisma.facility.deleteMany();

  const createdFacilities = [];
  for (const item of facilitiesData) {
    const fac = await prisma.facility.create({ data: item });
    createdFacilities.push(fac);
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  await prisma.reservation.createMany({
    data: [
      {
        userId: mahasiswa.id,
        facilityId: createdFacilities[0].id,
        reservationDate: tomorrow,
        startTime: "08:00",
        endTime: "12:00",
        purpose: "Seminar Nasional Teknologi Informasi Himpunan Mahasiswa",
        status: ReservationStatus.APPROVED,
        adminNote: "Disetujui. Silakan ambil kunci ruang kontrol ke bagian Sarpras H-1.",
      },
      {
        userId: dosen.id,
        facilityId: createdFacilities[1].id,
        reservationDate: tomorrow,
        startTime: "13:00",
        endTime: "15:30",
        purpose: "Workshop Pelatihan Pengembangan Aplikasi Web Modern",
        status: ReservationStatus.PENDING,
        adminNote: null,
      },
    ],
  });

  console.log("Seeding selesai! Akun siap digunakan:");
  console.log("- Admin : admin@kampus.ac.id / password123");
  console.log("- User  : rizal@mhs.kampus.ac.id / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });