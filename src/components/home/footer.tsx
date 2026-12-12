import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCta() {
    return (
        <section className="px-[22px] py-[140px] text-center max-md:py-24">
            <h2 className="mx-auto mb-7 max-w-[14ch] text-[clamp(32px,5.4vw,56px)] font-bold leading-[1.07] tracking-[-0.025em]">
                Cek bantuan Anda sekarang.
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-x-[22px] gap-y-3">
                <Button asChild size="lg" className="h-11 rounded-full px-6 text-[17px] font-normal">
                    <Link href="/masuk">Masuk dengan NIK</Link>
                </Button>
                <Link href="#daftar" className="text-primary hover:underline">
                    Belum terdaftar? Daftar ›
                </Link>
            </div>
        </section>
    );
}

export function Footer() {
    return (
        <footer className="bg-muted pb-7 pt-5 text-xs leading-[1.33] tracking-[-0.01em] text-muted-foreground">
            <div className="mx-auto flex max-w-[980px] flex-wrap justify-between gap-4 border-t border-border px-[22px] pt-4">
                <span>Layanan informasi penerima bantuan sosial.</span>
                <span>Hak cipta © 2026 Bansos Kita.</span>
            </div>
        </footer>
    );
}