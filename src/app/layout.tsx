import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { getSession } from "@/lib/session";
import Navbar from "@/components/Navbar";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SiRuang Kampus - Sistem Reservasi Ruangan & Fasilitas",
  description: "Aplikasi Peminjaman Ruangan dan Fasilitas Kampus",
};

async function NavbarSection() {
  const session = await getSession();
  return <Navbar session={session} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn("font-sans", geist.variable)}>
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased`}>
        <Suspense fallback={null}>
          <NavbarSection />
        </Suspense>
        <main>{children}</main>
      </body>
    </html>
  );
}