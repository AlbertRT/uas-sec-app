import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RecipientsTable } from "@/components/admin/recipients-table";
import { requireAdminPage } from "@/lib/admin-auth";
import { getRecipientRows, getStatusCounts } from "@/lib/admin-data";
import { toClientError } from "@/lib/errors";
import { isVulnerable } from "@/lib/security-mode";
import { statusLabel, type Status } from "@/lib/labels";
import type { RecipientRow } from "@/lib/admin-types";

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

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
    await requireAdminPage();
    const { q } = await searchParams;
    const vulnerable = await isVulnerable();
    const counts = await getStatusCounts();

    let rows: RecipientRow[] = [];
    let searchError: string | null = null;
    try {
        rows = await getRecipientRows(q);
    } catch (e) {
        // A10: di mode vulnerable teks error database (termasuk potongan SQL) tampil di sini.
        searchError = (await toClientError(e, "Pencarian gagal")).error;
    }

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

                <form method="get" className="mb-4 flex gap-3">
                    <Input
                        name="q"
                        defaultValue={q ?? ""}
                        placeholder="Cari nama atau desa di database"
                        aria-label="Cari di database"
                        className="h-11 rounded-full px-4 sm:max-w-sm"
                    />
                    <Button type="submit" variant="outline" className="h-11 rounded-full px-5">Cari</Button>
                    {q && (
                        <Button asChild variant="ghost" className="h-11 rounded-full">
                            <Link href="/admin/dashboard">Reset</Link>
                        </Button>
                    )}
                </form>

                {searchError && (
                    <pre role="alert" className="mb-4 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-destructive/10 p-4 text-xs text-destructive">
            {searchError}
          </pre>
                )}

                <RecipientsTable recipients={rows} unsafeHtml={vulnerable} />
            </section>
        </>
    );
}