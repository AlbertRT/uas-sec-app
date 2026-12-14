"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AidBadges, StatusBadge } from "./status-badge";
import { aidLabel, formatShortDate, statusLabel, type AidKind, type Status } from "@/lib/labels";
import type { AidEntry, RecipientRow } from "@/lib/admin-types";
import { validateRecipientEdit, type FieldErrors, type RecipientEdit } from "@/lib/registration";
import { updateRecipient } from "@/app/admin/actions/actions";
import { STATUS_ORDER, allowedStatuses, hasAid, isDataLocked } from "@/lib/status-flow";

const AID_KINDS: AidKind[] = ["TUNAI", "SEMBAKO", "BEASISWA", "LAINNYA"];

type AidForm = { queueNumber: string; pickupDate: string; pickupLocation: string; description: string };

export function BantuanManager({ initial }: { initial: RecipientRow[] }) {
    const [rows, setRows] = useState(initial);
    const [editingId, setEditingId] = useState<string | null>(null);
    const editing = rows.find((r) => r.id === editingId) ?? null;

    const nextQueue = (type: AidKind) =>
        Math.max(0, ...rows.flatMap((r) => r.aids).filter((a) => a.type === type).map((a) => a.queueNumber)) + 1;

    async function save(updated: RecipientRow) {
        const res = await updateRecipient({
            id: updated.id,
            status: updated.status,
            fullName: updated.fullName,
            phone: updated.phone,
            city: updated.city,
            district: updated.district,
            village: updated.village,
            aids: updated.aids,
        });
        if (!res.ok) {
            toast.error("Gagal menyimpan", { description: res.error });
            return;
        }
        setRows((rs) => rs.map((r) => (r.id === updated.id ? updated : r)));
        setEditingId(null);
        toast.success("Perubahan disimpan", { description: updated.fullName });
    }

    return (
        <div>
            <section aria-label="Daftar bantuan">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {AID_KINDS.map((type) => (
                        <Card key={type} className="gap-0 rounded-3xl border-0 bg-muted p-5 shadow-none">
                            <p className="text-sm text-muted-foreground">{aidLabel[type]}</p>
                            <p className="mt-1 text-[34px] font-bold leading-none tracking-[-0.03em]">
                                {rows.filter((r) => r.aids.some((a) => a.type === type)).length}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">penerima</p>
                        </Card>
                    ))}
                </div>
            </section>

            <section className="mt-12">
                <h2 className="text-[28px] font-bold tracking-[-0.025em]">Kelola pendaftar</h2>
                <div className="mt-4 rounded-3xl border border-border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-5">Nama</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Bantuan</TableHead>
                                <TableHead className="pr-5 text-right"><span className="sr-only">Aksi</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">Belum ada pendaftar.</TableCell>
                                </TableRow>
                            )}
                            {rows.map((r) => (
                                <TableRow key={r.id}>
                                    <TableCell className="py-4 pl-5">
                                        <div className="font-medium">{r.fullName}</div>
                                        <div className="text-xs text-muted-foreground">{r.city} · Daftar {formatShortDate(new Date(r.createdAt))}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5">
                                            <StatusBadge status={r.status} />
                                            {isDataLocked(r.status) && <Lock className="size-3.5 text-muted-foreground" aria-label="Data terkunci" />}
                                        </div>
                                    </TableCell>
                                    <TableCell><AidBadges aids={r.aids} /></TableCell>
                                    <TableCell className="pr-5 text-right">
                                        <Button variant="outline" size="sm" className="rounded-full" onClick={() => setEditingId(r.id)}>
                                            {allowedStatuses(r.status).length === 1 ? "Lihat" : "Kelola"}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Sheet open={!!editing} onOpenChange={(o) => !o && setEditingId(null)}>
                <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-[480px]">
                    {editing && (
                        <EditForm key={editing.id} recipient={editing} nextQueue={nextQueue} onSave={save} onCancel={() => setEditingId(null)} />
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}

function F({
               label, htmlFor, error, children, className,
           }: { label: string; htmlFor: string; error?: string; children: React.ReactNode; className?: string }) {
    return (
        <div className={className}>
            <Label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">{label}</Label>
            {children}
            {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>
    );
}

function EditForm({
                      recipient, nextQueue, onSave, onCancel,
                  }: {
    recipient: RecipientRow;
    nextQueue: (t: AidKind) => number;
    onSave: (r: RecipientRow) => Promise<void>;
    onCancel: () => void;
}) {
    const allowed = allowedStatuses(recipient.status); // tetap atau naik satu tahap
    const final = allowed.length === 1; // status final (Ditolak / Diproses): tidak ada pilihan lain
    const dataLocked = isDataLocked(recipient.status); // data & bantuan tidak bisa diubah lagi
    const [status, setStatus] = useState<Status>(recipient.status);
    const [person, setPerson] = useState<RecipientEdit>({
        fullName: recipient.fullName,
        phone: recipient.phone,
        city: recipient.city,
        district: recipient.district,
        village: recipient.village,
    });
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [draft, setDraft] = useState<RecipientRow | null>(null);
    const [aids, setAids] = useState<Partial<Record<AidKind, AidForm>>>(() =>
        Object.fromEntries(
            recipient.aids.map((a) => [
                a.type,
                { queueNumber: String(a.queueNumber), pickupDate: a.pickupDate ?? "", pickupLocation: a.pickupLocation, description: a.description ?? "" },
            ]),
        ),
    );
    const canAid = hasAid(status);
    const changing = status !== recipient.status; // setiap perubahan status tidak bisa dibatalkan

    function setField(field: keyof RecipientEdit, value: string) {
        setPerson((p) => ({ ...p, [field]: value }));
        setErrors((e) => ({ ...e, [field]: undefined }));
        setError(null);
    }
    function toggle(type: AidKind, on: boolean) {
        setAids((a) => {
            const n = { ...a };
            if (on) n[type] = { queueNumber: String(nextQueue(type)), pickupDate: "", pickupLocation: "", description: "" };
            else delete n[type];
            return n;
        });
    }
    function patch(type: AidKind, field: keyof AidForm, value: string) {
        setAids((a) => ({ ...a, [type]: { ...a[type]!, [field]: value } }));
        setError(null);
    }

    function buildDraft(): RecipientRow | null {
        const trimmed: RecipientEdit = {
            fullName: person.fullName.trim(),
            phone: person.phone.trim(),
            city: person.city.trim(),
            district: person.district.trim(),
            village: person.village.trim(),
        };
        const personErrors = validateRecipientEdit(trimmed);
        setErrors(personErrors);
        if (Object.keys(personErrors).length > 0) {
            setError("Periksa kembali data pendaftar.");
            return null;
        }

        const entries: AidEntry[] = [];
        if (canAid) {
            for (const type of AID_KINDS) {
                const f = aids[type];
                if (!f) continue;
                const n = Number(f.queueNumber);
                if (!Number.isInteger(n) || n < 1) {
                    setError(`Nomor urut ${aidLabel[type]} harus angka mulai dari 1.`);
                    return null;
                }
                if (type === "LAINNYA" && !f.description.trim()) {
                    setError("Isi keterangan untuk bantuan lainnya.");
                    return null;
                }
                entries.push({
                    type,
                    description: type === "LAINNYA" ? f.description.trim() : undefined,
                    queueNumber: n,
                    pickupDate: f.pickupDate || null,
                    pickupLocation: f.pickupLocation.trim(),
                });
            }
        }
        return { ...recipient, ...trimmed, status, aids: entries };
    }

    function commit(d: RecipientRow) {
        setSaving(true);
        onSave(d).finally(() => setSaving(false));
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const d = buildDraft();
        if (!d) return;
        if (changing) {
            setDraft(d); // perubahan status tidak bisa dibatalkan, minta konfirmasi dulu
            setConfirmOpen(true);
            return;
        }
        commit(d);
    }

    return (
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
            <SheetHeader>
                <SheetTitle className="text-2xl font-bold tracking-[-0.02em]">{recipient.fullName}</SheetTitle>
                <SheetDescription>
                    Daftar {formatShortDate(new Date(recipient.createdAt))}. NIK dan nomor KK tidak bisa diubah.
                </SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 px-4 pb-4">
                {dataLocked && (
                    <p role="note" className="flex items-start gap-2 rounded-2xl bg-muted p-4 text-sm">
                        <Lock className="mt-0.5 size-4 flex-none" aria-hidden="true" />
                        <span>
              {recipient.status === "DITERIMA"
                  ? "Data pendaftar dan bantuan sudah terkunci. Satu-satunya perubahan yang masih bisa dilakukan adalah menaikkan status ke Diproses."
                  : "Pendaftaran ini sudah final dan tidak bisa diubah lagi."}
            </span>
                    </p>
                )}

                <fieldset disabled={dataLocked} className="grid gap-3 disabled:opacity-60 sm:grid-cols-2">
                    <legend className="mb-3 text-sm font-medium">Data pendaftar</legend>
                    <F label="Nama lengkap" htmlFor="fullName" error={errors.fullName} className="sm:col-span-2">
                        <Input id="fullName" value={person.fullName} onChange={(e) => setField("fullName", e.target.value)} autoComplete="off" className="h-11 rounded-xl" />
                    </F>
                    <F label="Nomor ponsel" htmlFor="phone" error={errors.phone} className="sm:col-span-2">
                        <Input id="phone" inputMode="tel" value={person.phone} onChange={(e) => setField("phone", e.target.value.replace(/\D/g, "").slice(0, 13))} autoComplete="off" className="h-11 rounded-xl" />
                    </F>
                    <F label="Kabupaten / Kota" htmlFor="city" error={errors.city} className="sm:col-span-2">
                        <Input id="city" value={person.city} onChange={(e) => setField("city", e.target.value)} autoComplete="off" className="h-11 rounded-xl" />
                    </F>
                    <F label="Kecamatan" htmlFor="district" error={errors.district}>
                        <Input id="district" value={person.district} onChange={(e) => setField("district", e.target.value)} autoComplete="off" className="h-11 rounded-xl" />
                    </F>
                    <F label="Desa / Kelurahan" htmlFor="village" error={errors.village}>
                        <Input id="village" value={person.village} onChange={(e) => setField("village", e.target.value)} autoComplete="off" className="h-11 rounded-xl" />
                    </F>
                </fieldset>

                <F label="Status pendaftaran" htmlFor="status">
                    <Select value={status} disabled={final} onValueChange={(v) => { setStatus(v as Status); setError(null); }}>
                        <SelectTrigger id="status" className="h-12 w-full rounded-2xl px-4">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {STATUS_ORDER.map((s) => (
                                <SelectItem key={s} value={s} disabled={!allowed.includes(s)}>{statusLabel[s]}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                        {final && <Lock className="mt-0.5 size-3.5 flex-none" aria-hidden="true" />}
                        <span>
              {final
                  ? "Status ini sudah final dan tidak bisa diubah lagi."
                  : "Urutan tahap: Dalam pengecekan, Diterima, lalu Diproses. Ditolak setara dengan Dalam pengecekan. Status hanya bisa naik, tidak bisa kembali."}
            </span>
                    </p>
                </F>

                <fieldset disabled={dataLocked || !canAid} className="space-y-3 disabled:opacity-50">
                    <legend className="text-sm font-medium">Bantuan yang boleh diambil</legend>
                    <p className="text-sm text-muted-foreground">
                        {canAid
                            ? "Pilih bantuan, lalu isi nomor urut dan jadwal ambil."
                            : "Bantuan bisa dipilih setelah status Diterima atau Diproses. Pada status lain, bantuan dilepas saat disimpan."}
                    </p>
                    {AID_KINDS.map((type) => {
                        const f = aids[type];
                        return (
                            <div key={type} className="rounded-2xl border border-border p-4">
                                <div className="flex items-center gap-3">
                                    <Checkbox id={`aid-${type}`} checked={!!f} onCheckedChange={(v) => toggle(type, v === true)} className="size-5" />
                                    <Label htmlFor={`aid-${type}`} className="text-base font-medium">{aidLabel[type]}</Label>
                                </div>
                                {f && (
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <F label="Nomor urut" htmlFor={`${type}-queue`}>
                                            <Input id={`${type}-queue`} type="number" min={1} value={f.queueNumber} onChange={(e) => patch(type, "queueNumber", e.target.value)} className="h-11 rounded-xl" />
                                        </F>
                                        <F label="Tanggal ambil" htmlFor={`${type}-date`}>
                                            <Input id={`${type}-date`} type="date" value={f.pickupDate} onChange={(e) => patch(type, "pickupDate", e.target.value)} className="h-11 rounded-xl" />
                                        </F>
                                        <F label="Lokasi pengambilan" htmlFor={`${type}-loc`} className="sm:col-span-2">
                                            <Input id={`${type}-loc`} value={f.pickupLocation} onChange={(e) => patch(type, "pickupLocation", e.target.value)} className="h-11 rounded-xl" />
                                        </F>
                                        {type === "LAINNYA" && (
                                            <F label="Keterangan" htmlFor={`${type}-desc`} className="sm:col-span-2">
                                                <Input id={`${type}-desc`} value={f.description} onChange={(e) => patch(type, "description", e.target.value)} className="h-11 rounded-xl" />
                                            </F>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </fieldset>

                <p role="alert" className="min-h-5 text-sm text-destructive">{error}</p>
            </div>

            <SheetFooter className="flex-row justify-end gap-3 border-t border-border">
                <Button type="button" variant="ghost" className="rounded-full" onClick={onCancel}>Batal</Button>
                <Button type="submit" disabled={saving || (dataLocked && !changing)} className="rounded-full px-6">
                    {saving ? "Menyimpan…" : "Simpan perubahan"}
                </Button>
            </SheetFooter>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Ubah status ke {statusLabel[status]}?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {status === "DITOLAK"
                                ? `Setelah disimpan, pendaftaran ${recipient.fullName} yang ditolak tidak bisa diubah lagi, termasuk datanya.`
                                : status === "DITERIMA"
                                    ? `Setelah disimpan, data dan bantuan ${recipient.fullName} tidak bisa diubah lagi dan status hanya bisa dinaikkan ke Diproses. Pastikan bantuan, nomor urut, jadwal, dan lokasi sudah benar.`
                                    : `Setelah disimpan, pendaftaran ${recipient.fullName} sudah final dan tidak bisa diubah lagi.`}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={() => draft && commit(draft)}>Ya, simpan</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </form>
    );
}