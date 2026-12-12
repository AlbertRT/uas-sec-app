import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import {Toaster} from "@/components/ui/sonner";

// Fallback untuk perangkat non-Apple (SF Pro dipakai otomatis di macOS/iOS)
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Bansos Kita",
  description:
      "Lihat status, jadwal, dan kode pengambilan bantuan sosial Anda dalam satu tempat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
      <html lang="id" className={inter.variable}>
          <body className="font-sans">
            {children}
            <Toaster position={"top-right"} />
          </body>
      </html>
  );
}