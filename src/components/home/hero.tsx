import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StepState = "done" | "now" | "todo";
const steps: { label: string; state: StepState }[] = [
    { label: "Data dicek", state: "done" },
    { label: "Disetujui", state: "done" },
    { label: "Siap diambil", state: "now" },
    { label: "Diterima", state: "todo" },
];

const stepStyle: Record<StepState, string> = {
    done: "text-foreground before:bg-primary after:bg-primary",
    now: "font-semibold text-foreground before:bg-primary before:ring-[5px] before:ring-primary/25 after:bg-border",
    todo: "text-muted-foreground before:bg-border after:bg-border",
};

export function Hero({ loggedIn = false }: { loggedIn?: boolean }) {
    return (
        <section className="px-[22px] pt-14 text-center md:pt-[88px]">
            <h1 className="mx-auto max-w-[12ch] text-[clamp(44px,8.4vw,88px)] font-bold leading-[1.05] tracking-[-0.03em]">
                Bantuan sosial. Tanpa antre.
            </h1>
            <p className="mx-auto mt-[22px] max-w-[30ch] text-[clamp(19px,2.4vw,28px)] font-medium leading-tight tracking-[-0.015em] text-muted-foreground">
                Lihat status, jadwal, dan kode pengambilan bantuan Anda dalam satu tempat.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-[22px]">
                <Button asChild size="lg" className="h-11 rounded-full px-6 text-[17px] font-normal">
                    <Link href={loggedIn ? "/pendaftar" : "/masuk"}>
                        {loggedIn ? "Lihat status pendaftaran" : "Masuk dengan NIK"}
                    </Link>
                </Button>
                <Button asChild variant="link" className="text-[17px] font-normal text-primary">
                    <Link href="#cara">Lihat cara kerjanya ›</Link>
                </Button>
            </div>

            {/* "Foto produk": contoh tampilan status bantuan */}
            <div
                aria-label="Contoh tampilan status bantuan"
                className="mx-auto mt-16 max-w-[980px] rounded-[32px] bg-muted p-[clamp(18px,5vw,64px)]"
            >
                <div className="rounded-3xl bg-card p-[clamp(22px,4vw,40px)] text-left shadow-[0_24px_64px_rgba(0,0,0,0.08)]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <small className="block text-sm text-muted-foreground">PKH Tahap 4</small>
                            <div className="mt-1 text-[clamp(40px,7vw,64px)] font-bold leading-[1.05] tracking-[-0.03em]">
                                Rp 750.000
                            </div>
                        </div>
                        <Badge className="rounded-full border-0 bg-success-soft px-3.5 py-1.5 text-sm font-semibold text-success">
                            Siap dicairkan
                        </Badge>
                    </div>
                    <p className="mt-2.5 text-muted-foreground">
                        Ambil di Kantor Pos Cilandak, 3–7 Desember 2026.
                    </p>
                    <ol className="mt-9 grid grid-cols-4">
                        {steps.map((s) => (
                            <li
                                key={s.label}
                                className={cn(
                                    "relative pt-6 text-xs sm:text-sm",
                                    "before:absolute before:left-0 before:top-0 before:size-3 before:rounded-full",
                                    "after:absolute after:left-[18px] after:right-2 after:top-[5px] after:h-0.5 last:after:hidden",
                                    stepStyle[s.state],
                                )}
                            >
                                {s.label}
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}