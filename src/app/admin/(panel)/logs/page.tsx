import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdminPage } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { isVulnerable } from "@/lib/security-mode";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Log keamanan – Admin Bansos Kita" };

const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Jakarta" });
const levelClass: Record<string, string> = {
    INFO: "bg-muted text-foreground",
    WARN: "bg-primary/10 text-primary",
    ALERT: "bg-destructive/10 text-destructive",
};

export default async function LogsPage() {
    await requireAdminPage({ strict: true });
    const vulnerable = await isVulnerable();
    const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });

    return (
        <>
            <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Log keamanan.</h1>
            <p className="mb-8 mt-2 text-lg text-muted-foreground">200 kejadian terakhir: login, akses ditolak, perubahan status, dan error.</p>

            <div className="rounded-3xl border border-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="pl-5">Waktu</TableHead>
                            <TableHead>Level</TableHead>
                            <TableHead>Kejadian</TableHead>
                            <TableHead>Aktor</TableHead>
                            <TableHead>IP</TableHead>
                            <TableHead className="pr-5">Detail</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logs.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                    {vulnerable
                                        ? "Mode vulnerable tidak mencatat log keamanan, jadi tabel ini kosong. Ini sengaja (A09)."
                                        : "Belum ada kejadian tercatat."}
                                </TableCell>
                            </TableRow>
                        )}
                        {logs.map((l) => (
                            <TableRow key={l.id}>
                                <TableCell className="whitespace-nowrap py-3 pl-5">{fmt.format(l.createdAt)}</TableCell>
                                <TableCell>
                                    <Badge className={cn("rounded-full border-0 px-2.5 py-0.5 text-xs font-semibold", levelClass[l.level] ?? levelClass.INFO)}>
                                        {l.level}
                                    </Badge>
                                </TableCell>
                                <TableCell className="font-medium">{l.event}</TableCell>
                                <TableCell className="max-w-[160px] truncate">{l.actor ?? "-"}</TableCell>
                                <TableCell>{l.ip ?? "-"}</TableCell>
                                <TableCell className="pr-5 text-muted-foreground">{l.detail ?? "-"}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}