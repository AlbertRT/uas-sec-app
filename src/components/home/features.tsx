import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const items = [
    { title: "Status yang jelas.", desc: "Dari data dicek sampai diterima, setiap tahap terlihat langsung.", inverted: false },
    { title: "Kode pengambilan.", desc: "Tunjukkan satu kode ke petugas. Tidak perlu membawa banyak berkas.", inverted: true },
    { title: "Riwayat lengkap.", desc: "Semua bantuan yang pernah Anda terima, tersimpan rapi dan bisa dicek kapan saja.", inverted: true },
    { title: "Kabar resmi.", desc: "Jadwal dan perubahan lokasi datang langsung dari penyelenggara program.", inverted: false },
];

export function Features() {
    return (
        <section id="fitur" className="mx-auto max-w-[980px] px-[22px] pt-20 md:pt-[120px]">
            <div className="mb-14 text-center">
                <h2 className="mx-auto max-w-[16ch] text-[clamp(32px,5.4vw,56px)] font-bold leading-[1.07] tracking-[-0.025em]">
                    Semua bantuan Anda. Satu halaman.
                </h2>
                <p className="mx-auto mt-4 max-w-[36ch] text-[clamp(17px,2vw,21px)] leading-snug text-muted-foreground">
                    Tidak perlu bertanya ke banyak tempat untuk tahu bantuan Anda sudah sampai mana.
                </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
                {items.map((it) => (
                    <Card
                        key={it.title}
                        className={cn(
                            "min-h-[280px] gap-0 rounded-[28px] border-0 p-[clamp(28px,4vw,44px)] shadow-none md:min-h-[340px]",
                            it.inverted ? "bg-foreground text-background" : "bg-muted",
                        )}
                    >
                        <h3 className="max-w-[11ch] text-[clamp(26px,3.4vw,34px)] font-bold leading-[1.1] tracking-[-0.025em]">
                            {it.title}
                        </h3>
                        <p className={cn("mt-3.5 max-w-[28ch] text-[19px] leading-snug", it.inverted ? "text-background/60" : "text-muted-foreground")}>
                            {it.desc}
                        </p>
                        <Link href="#cara" className={cn("mt-auto pt-7 hover:underline", it.inverted ? "text-[#2997ff]" : "text-primary")}>
                            Pelajari ›
                        </Link>
                    </Card>
                ))}
            </div>
        </section>
    );
}