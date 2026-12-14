"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { changeOtpDelivery, changeSecurityMode } from "@/app/admin/actions/actions";

type Mode = "secure" | "vulnerable";
type OtpDelivery = "screen" | "sms";

function OptionCard({
                        value, selected, title, disabled, children,
                    }: { value: string; selected: boolean; title: string; disabled?: boolean; children: React.ReactNode }) {
    return (
        <Label
            htmlFor={`opt-${value}`}
            className={cn(
                "flex items-start gap-3 rounded-2xl border bg-card p-4 font-normal",
                disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                selected ? "border-primary ring-1 ring-primary" : "border-border",
            )}
        >
            <RadioGroupItem id={`opt-${value}`} value={value} disabled={disabled} className="mt-1" />
            <span>
        <span className="block text-base font-semibold">{title}</span>
        <span className="mt-1 block text-sm leading-snug text-muted-foreground">{children}</span>
      </span>
        </Label>
    );
}

export function SettingsPanel({
                                  initialMode, initialOtp, allowVulnerable,
                              }: { initialMode: Mode; initialOtp: OtpDelivery; allowVulnerable: boolean }) {
    const router = useRouter();
    const [appliedMode, setAppliedMode] = useState<Mode>(initialMode);
    const [mode, setMode] = useState<Mode>(initialMode);
    const [appliedOtp, setAppliedOtp] = useState<OtpDelivery>(initialOtp);
    const [otp, setOtp] = useState<OtpDelivery>(initialOtp);
    const [pending, startTransition] = useTransition();

    function applyMode() {
        startTransition(async () => {
            const res = await changeSecurityMode(mode);
            if (!res.ok) {
                toast.error("Gagal mengganti mode", { description: res.error });
                return;
            }
            setAppliedMode(mode);
            toast.success(`Mode ${mode} diterapkan`, { description: "Data pendaftar lama sudah dihapus." });
            router.refresh();
        });
    }

    function saveOtp() {
        startTransition(async () => {
            const res = await changeOtpDelivery(otp);
            if (!res.ok) {
                toast.error("Gagal menyimpan", { description: res.error });
                return;
            }
            setAppliedOtp(otp);
            toast.success("Pengaturan OTP disimpan");
        });
    }

    return (
        <div className="space-y-6">
            <Card className="gap-0 rounded-3xl border-0 bg-muted p-6 shadow-none sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[26px] font-bold tracking-[-0.025em]">Mode keamanan</h2>
                    <Badge className={cn("rounded-full border-0 px-3 py-1 text-xs font-semibold", appliedMode === "secure" ? "bg-success-soft text-success" : "bg-destructive/10 text-destructive")}>
                        Aktif: {appliedMode === "secure" ? "Secure" : "Vulnerable"}
                    </Badge>
                </div>
                <p className="mt-2 text-muted-foreground">Pilih cara aplikasi menyimpan dan melindungi data.</p>

                <RadioGroup value={mode} onValueChange={(v) => setMode(v as Mode)} className="mt-5 grid gap-3">
                    <OptionCard value="secure" selected={mode === "secure"} title="Secure (default)">
                        NIK, nomor KK, dan OTP disimpan sebagai hash. Validasi di server, otorisasi, batas percobaan, audit log, dan pesan error yang aman aktif.
                    </OptionCard>
                    <OptionCard value="vulnerable" selected={mode === "vulnerable"} title="Vulnerable" disabled={!allowVulnerable}>
                        Kerentanan OWASP sengaja diaktifkan untuk demo (lihat katalog di bawah). Hanya untuk lab dengan data contoh.
                    </OptionCard>
                </RadioGroup>

                {!allowVulnerable && (
                    <p className="mt-4 text-sm text-muted-foreground">
                        Mode vulnerable dimatikan di server. Set <code className="rounded bg-background px-1.5 py-0.5 text-xs">ALLOW_VULNERABLE_MODE=true</code> di .env dan restart untuk mengaktifkannya.
                    </p>
                )}
                {mode === "vulnerable" && (
                    <p role="note" className="mt-4 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
                        Jangan gunakan data asli di mode ini, jangan buka ke jaringan publik, dan pakai database khusus lab.
                    </p>
                )}
                <p className="mt-4 text-sm text-muted-foreground">
                    Mengganti mode menghapus semua data pendaftar, karena data yang tersimpan di satu mode (hash atau plaintext) tidak bisa dibaca di mode lain. Akun admin tetap ada.
                </p>

                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button className="mt-5 rounded-full px-6" disabled={mode === appliedMode || pending}>Terapkan mode</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Ganti ke mode {mode}?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Semua data pendaftar akan dihapus. Akun admin tidak ikut terhapus. Tindakan ini tidak bisa dibatalkan.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction onClick={applyMode}>Ya, ganti mode</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </Card>

            <Card className="gap-0 rounded-3xl border-0 bg-muted p-6 shadow-none sm:p-8">
                <h2 className="text-[26px] font-bold tracking-[-0.025em]">Pengiriman OTP</h2>
                <p className="mt-2 text-muted-foreground">Pilih bagaimana kode verifikasi sampai ke pengguna.</p>

                <RadioGroup value={otp} onValueChange={(v) => setOtp(v as OtpDelivery)} className="mt-5 grid gap-3">
                    <OptionCard value="screen" selected={otp === "screen"} title="Tampilkan di halaman">
                        Kode muncul sebagai notifikasi di layar /daftar dan /masuk. Cocok untuk pengembangan dan demo.
                    </OptionCard>
                    <OptionCard value="sms" selected={otp === "sms"} title="Kirim lewat SMS">
                        Belum ada penyedia SMS yang tersambung, jadi kode tidak akan sampai ke pengguna.
                    </OptionCard>
                </RadioGroup>

                <Button className="mt-5 rounded-full px-6" disabled={otp === appliedOtp || pending} onClick={saveOtp}>
                    Simpan
                </Button>
            </Card>
        </div>
    );
}