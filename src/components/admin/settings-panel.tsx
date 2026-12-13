"use client";

import { useState } from "react";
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

type Mode = "secure" | "vulnerable";
type OtpDelivery = "screen" | "sms";

function OptionCard({ value, selected, title, children }: { value: string; selected: boolean; title: string; children: React.ReactNode }) {
    return (
        <Label
            htmlFor={`opt-${value}`}
            className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4 font-normal",
                selected ? "border-primary ring-1 ring-primary" : "border-border",
            )}
        >
            <RadioGroupItem id={`opt-${value}`} value={value} className="mt-1" />
            <span>
        <span className="block text-base font-semibold">{title}</span>
        <span className="mt-1 block text-sm leading-snug text-muted-foreground">{children}</span>
      </span>
        </Label>
    );
}

export function SettingsPanel() {
    // TODO: nilai awal dari DB (getSecurityMode + setting otp_delivery)
    const [appliedMode, setAppliedMode] = useState<Mode>("secure");
    const [mode, setMode] = useState<Mode>("secure");
    const [appliedOtp, setAppliedOtp] = useState<OtpDelivery>("screen");
    const [otp, setOtp] = useState<OtpDelivery>("screen");

    function applyMode() {
        // TODO: server action setSecurityMode(mode) + hapus data pendaftar + revalidatePath("/", "layout")
        setAppliedMode(mode);
        toast.success(`Mode ${mode} diterapkan`, { description: "Data contoh, belum tersambung ke database." });
    }
    function saveOtp() {
        // TODO: server action setOtpDelivery(otp)
        setAppliedOtp(otp);
        toast.success("Pengaturan OTP disimpan", { description: "Data contoh, belum tersambung ke database." });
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
                        NIK, nomor KK, dan OTP disimpan sebagai hash. Validasi di server, batas percobaan OTP, dan pesan error seragam aktif.
                    </OptionCard>
                    <OptionCard value="vulnerable" selected={mode === "vulnerable"} title="Vulnerable">
                        NIK, nomor KK, dan OTP disimpan apa adanya, tanpa kontrol keamanan tambahan. Hanya untuk demo di lingkungan lab.
                    </OptionCard>
                </RadioGroup>

                {mode === "vulnerable" && (
                    <p role="note" className="mt-4 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
                        Jangan gunakan data asli di mode ini dan jangan jalankan di server yang bisa diakses publik.
                    </p>
                )}
                <p className="mt-4 text-sm text-muted-foreground">
                    Mengganti mode menghapus semua data pendaftar, karena data yang tersimpan di satu mode tidak bisa dibaca di mode lain.
                    Mode vulnerable hanya bisa dipilih jika <code className="rounded bg-background px-1.5 py-0.5 text-xs">ALLOW_VULNERABLE_MODE=true</code> di server.
                </p>

                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button className="mt-5 rounded-full px-6" disabled={mode === appliedMode}>Terapkan mode</Button>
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
                        Kode dikirim ke nomor ponsel pendaftar. Belum tersedia: perlu penyedia SMS yang disambungkan lebih dulu.
                    </OptionCard>
                </RadioGroup>

                <Button className="mt-5 rounded-full px-6" disabled={otp === appliedOtp} onClick={saveOtp}>
                    Simpan
                </Button>
            </Card>
        </div>
    );
}