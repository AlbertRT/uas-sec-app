import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const needs = [
    "KTP dengan NIK 16 angka",
    "Kartu Keluarga (KK)",
    "Nomor ponsel aktif untuk menerima SMS",
];

export function Register() {
    return (
        <section id="daftar" className="mx-auto max-w-[980px] px-[22px] pt-20 md:pt-[120px]">
            <div className="grid gap-10 rounded-[32px] bg-muted p-[clamp(28px,5vw,64px)] md:grid-cols-2 md:items-center">
                <div>
                    <h2 className="max-w-[12ch] text-[clamp(32px,5vw,48px)] font-bold leading-[1.08] tracking-[-0.025em]">
                        Belum terdaftar? Daftar dulu.
                    </h2>
                    <p className="mt-4 max-w-[34ch] text-[19px] leading-snug text-muted-foreground">
                        Pendaftaran gratis dan hanya butuh beberapa menit. Data Anda akan diverifikasi petugas, lalu hasilnya kami kabari lewat SMS.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-[22px] gap-y-3">
                        <Button asChild size="lg" className="h-11 rounded-full px-6 text-[17px] font-normal">
                            <Link href="/daftar">Daftar sekarang</Link>
                        </Button>
                        <Link href="/masuk" className="text-primary hover:underline">
                            Sudah terdaftar? Masuk ›
                        </Link>
                    </div>
                </div>

                <div className="rounded-3xl bg-card p-[clamp(22px,3.5vw,36px)] shadow-[0_24px_64px_rgba(0,0,0,0.06)]">
                    <h3 className="text-2xl font-bold leading-tight tracking-[-0.02em]">Siapkan ini dulu.</h3>
                    <ul className="mt-5 space-y-4">
                        {needs.map((n) => (
                            <li key={n} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 flex-none place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                                <span>{n}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
                        Mendaftar belum berarti langsung menerima bantuan. Penerima ditentukan sesuai ketentuan masing-masing program.
                    </p>
                </div>
            </div>
        </section>
    );
}