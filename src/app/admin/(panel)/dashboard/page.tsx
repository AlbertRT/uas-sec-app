import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { RecipientsTable } from "@/components/admin/recipients-table";
import { requireAdminPage } from "@/lib/admin-auth";
import { getRecipientRows, getStatusCounts } from "@/lib/admin-data";
import { statusLabel, type Status } from "@/lib/labels";

export const metadata: Metadata = { title: "Dashboard – Admin Bansos Kita" };

const order: Status[] = ["DALAM_PENGECEKAN", "DIPROSES", "DITERIMA", "DITOLAK"];

function Stat({ label, value, className }: { label: string; value: number; className?: string }) {
    return (
        <Card className={`gap-0 rounded-3xl border-0 bg-muted p-5 shadow-none ${className ?? ""}`}>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 text-[40px] font-bold leading-none tracking-[-0.03em]">{value}</p>
        </Card>
    );
}

export default async function DashboardPage() {
    await requireAdminPage();
    const [counts, rows] = await Promise.all([getStatusCounts(), getRecipientRows()]);

    return (
        <>
            <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Dashboard.</h1>
            <p className="mt-2 text-lg text-muted-foreground">Ringkasan semua pendaftar bantuan sosial.</p>

            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
                <Stat label="Total pendaftar" value={counts.total} className="col-span-2 md:col-span-1" />
                {order.map((s) => (
                    <Stat key={s} label={statusLabel[s]} value={counts[s]} />
                ))}
            </div>

            <section className="mt-12">
                <h2 className="mb-4 text-[28px] font-bold tracking-[-0.025em]">Semua pendaftar</h2>
                <RecipientsTable recipients={rows} />
            </section>
        </>
    );
}