import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusTimeline } from "@/components/pendaftar/status-timeline";
import { getCurrentUser } from "@/lib/session";
import { aidLabel, formatDate, statusLabel, type Status } from "@/lib/labels";
import { hasAid } from "@/lib/status-flow";
import { logout } from "./actions/actions";

export const metadata: Metadata = { title: "Status pendaftaran – Bansos Kita" };

const badgeClass: Record<Status, string> = {
    DALAM_PENGECEKAN: "bg-muted text-foreground",
    DIPROSES: "bg-primary/10 text-primary",
    DITERIMA: "bg-success-soft text-success",
    DITOLAK: "bg-destructive/10 text-destructive",
};

const summary: Record<Status, string> = {
    DALAM_PENGECEKAN: "Petugas sedang memeriksa data Anda. Belum ada yang perlu Anda lakukan.",
    DIPROSES: "Pendaftaran Anda disetujui dan bantuan Anda sedang diproses.",
    DITERIMA: "Pendaftaran Anda disetujui. Petugas akan memproses bantuan Anda.",
    DITOLAK: "Pendaftaran Anda belum dapat diterima. Hubungi pendamping program atau kantor desa untuk informasi lebih lanjut.",
};

export default async function PendaftarPage() {
    const user = await getCurrentUser();
    const r = user?.recipient;
    if (!r) redirect("/masuk");

    const status = r.status as Status;
    const firstName = r.fullName.trim().split(/\s+/)[0];

    return (
        <div className="min-h-dvh">
            <header className="h-12 border-b border-border/50">
                <div className="mx-auto flex h-full max-w-[720px] items-center justify-between px-[22px]">
                    <Link href="/" className="font-semibold">
                        Bansos Kita
                    </Link>
                    <form action={logout}>
                        <Button type="submit" variant="link" className="h-auto p-0 text-xs text-primary">
                            Keluar
                        </Button>
                    </form>
                </div>
            </header>

            <main className="mx-auto max-w-[720px] px-[22px] pb-24 pt-12">
                <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Halo, {firstName}.</h1>
                <p className="mt-2 text-lg text-muted-foreground">Ini status pendaftaran bantuan sosial Anda.</p>

                <Card className="mt-8 gap-0 rounded-3xl border-0 bg-muted p-7 shadow-none">
                    <Badge className={`w-fit rounded-full border-0 px-3.5 py-1.5 text-sm font-semibold ${badgeClass[status]}`}>
                        {statusLabel[status]}
                    </Badge>
                    <p className="mt-4 text-xl leading-snug tracking-[-0.015em]">{summary[status]}</p>
                    <div className="mt-8">
                        <StatusTimeline status={status} />
                    </div>
                </Card>

                {hasAid(status) && (
                    <section className="mt-12" aria-labelledby="bantuan">
                        <h2 id="bantuan" className="text-[28px] font-bold tracking-[-0.025em]">
                            Bantuan Anda
                        </h2>
                        {r.aids.length === 0 ? (
                            <p className="mt-3 text-muted-foreground">
                                Petugas sedang menetapkan bantuan untuk Anda. Cek halaman ini lagi nanti.
                            </p>
                        ) : (
                            <div className="mt-5 grid gap-4">
                                {r.aids.map((a) => (
                                    <Card key={a.id} className="gap-0 rounded-3xl border-0 bg-muted p-6 shadow-none">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="text-2xl font-bold tracking-[-0.02em]">{aidLabel[a.type]}</h3>
                                                {a.type === "LAINNYA" && a.description && (
                                                    <p className="mt-1 text-muted-foreground">{a.description}</p>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-muted-foreground">Nomor urut</p>
                                                <p className="text-4xl font-bold leading-none tracking-[-0.03em]">{a.queueNumber}</p>
                                            </div>
                                        </div>
                                        <dl className="mt-5 space-y-3 border-t border-border pt-4">
                                            <div>
                                                <dt className="text-sm text-muted-foreground">Bisa diambil</dt>
                                                <dd className="font-medium">{a.pickupDate ? formatDate(a.pickupDate) : "Jadwal akan diumumkan"}</dd>
                                            </div>
                                            {a.pickupLocation && (
                                                <div>
                                                    <dt className="text-sm text-muted-foreground">Lokasi</dt>
                                                    <dd className="font-medium">{a.pickupLocation}</dd>
                                                </div>
                                            )}
                                        </dl>
                                    </Card>
                                ))}
                            </div>
                        )}
                        <p className="mt-4 text-sm text-muted-foreground">
                            Bawa KTP saat mengambil bantuan dan sebutkan nomor urut Anda kepada petugas.
                        </p>
                    </section>
                )}

                <section className="mt-12" aria-labelledby="data">
                    <h2 id="data" className="text-[28px] font-bold tracking-[-0.025em]">
                        Data pendaftar
                    </h2>
                    <dl className="mt-4 divide-y divide-border border-y border-border">
                        {[
                            ["Nama", r.fullName],
                            ["Nomor ponsel", r.phone],
                            ["Alamat", `${r.village}, ${r.district}, ${r.city}`],
                            ["Terdaftar pada", formatDate(r.createdAt)],
                        ].map(([k, v]) => (
                            <div key={k} className="flex flex-col gap-0.5 py-3.5 sm:flex-row sm:justify-between sm:gap-6">
                                <dt className="text-muted-foreground">{k}</dt>
                                <dd className="font-medium sm:text-right">{v}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </main>
        </div>
    );
}