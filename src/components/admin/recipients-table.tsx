"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AidBadges, StatusBadge } from "./status-badge";
import { formatShortDate, statusLabel, type Status } from "@/lib/labels";
import type { RecipientRow } from "@/lib/admin-types";

const STATUSES: Status[] = ["DALAM_PENGECEKAN", "DIPROSES", "DITERIMA", "DITOLAK"];

export function RecipientsTable({ recipients, unsafeHtml = false }: { recipients: RecipientRow[]; unsafeHtml?: boolean }) {
    const [q, setQ] = useState("");
    const [status, setStatus] = useState<Status | "ALL">("ALL");

    const rows = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return recipients.filter(
            (r) =>
                (status === "ALL" || r.status === status) &&
                (!needle || [r.fullName, r.phone, r.village, r.district, r.city].some((v) => v.toLowerCase().includes(needle))),
        );
    }, [recipients, q, status]);

    return (
        <div>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari nama, nomor HP, atau wilayah"
                    aria-label="Cari pendaftar"
                    className="h-11 rounded-full px-4 sm:max-w-sm"
                />
                <Select value={status} onValueChange={(v) => setStatus(v as Status | "ALL")}>
                    <SelectTrigger aria-label="Filter status" className="h-11 w-full rounded-full px-4 sm:w-[200px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">Semua status</SelectItem>
                        {STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>{statusLabel[s]}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="rounded-3xl border border-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="pl-5">Nama</TableHead>
                            <TableHead>Wilayah</TableHead>
                            <TableHead>No. HP</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="pr-5">Bantuan</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                                    Tidak ada data yang cocok.
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((r) => (
                                <TableRow key={r.id}>
                                    <TableCell className="py-4 pl-5">
                                        {unsafeHtml ? (
                                            // A05 (vulnerable): nama dirender sebagai HTML mentah (stored XSS).
                                            <div className="font-medium" dangerouslySetInnerHTML={{ __html: r.fullName }} />
                                        ) : (
                                            <div className="font-medium">{r.fullName}</div>
                                        )}
                                        <div className="text-xs text-muted-foreground">Daftar {formatShortDate(new Date(r.createdAt))}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div>{r.village}, {r.district}</div>
                                        <div className="text-xs text-muted-foreground">{r.city}</div>
                                    </TableCell>
                                    <TableCell>{r.phone}</TableCell>
                                    <TableCell><StatusBadge status={r.status} /></TableCell>
                                    <TableCell className="pr-5"><AidBadges aids={r.aids} /></TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
                {rows.length} dari {recipients.length} pendaftar
            </p>
        </div>
    );
}