"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { requestOtp, verifyOtp } from "@/app/masuk/action/action";

const NIK_LENGTH = 16;
const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export function LoginFlow() {
    const router = useRouter();
    const [step, setStep] = useState<"nik" | "otp">("nik");
    const [nik, setNik] = useState("");
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(0);
    const [pending, startTransition] = useTransition();

    useEffect(() => {
        if (cooldown <= 0) return;
        const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    function sendCode() {
        setError(null);
        startTransition(async () => {
            const res = await requestOtp(nik);
            if (!res.ok) return setError(res.error);
            setCode("");
            if (res.devCode) {
                toast("Kode verifikasi", {
                    description: `Kode Anda: ${res.devCode}. Berlaku 5 menit.`,
                    duration: 10000,
                });
            }
            setCooldown(RESEND_SECONDS);
            setStep("otp");
        });
    }

    function submitCode(value: string) {
        setError(null);
        startTransition(async () => {
            const res = await verifyOtp(nik, value);
            if (!res.ok) {
                setCode("");
                return setError(res.error);
            }
            router.push("/pendaftar");
        });
    }

    if (step === "otp") {
        return (
            <div>
                <h1 className="text-[40px] font-bold leading-[1.1] tracking-[-0.03em]">Masukkan kode.</h1>
                <p className="mt-3 text-muted-foreground">
                    Kode {OTP_LENGTH} angka muncul sebagai notifikasi di bagian atas layar.
                </p>

                <div className="mt-8">
                    <InputOTP
                        maxLength={OTP_LENGTH}
                        value={code}
                        onChange={setCode}
                        onComplete={submitCode}
                        pattern={REGEXP_ONLY_DIGITS}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        disabled={pending}
                        autoFocus
                        aria-label="Kode verifikasi"
                    >
                        <InputOTPGroup className="w-full justify-between">
                            {Array.from({ length: OTP_LENGTH }, (_, i) => (
                                <InputOTPSlot key={i} index={i} className="size-12 rounded-xl border text-xl first:rounded-xl first:border last:rounded-xl" />
                            ))}
                        </InputOTPGroup>
                    </InputOTP>
                </div>

                <p role="alert" className="mt-3 min-h-5 text-sm text-destructive">
                    {error}
                </p>

                <div className="mt-4 flex flex-col items-start gap-1">
                    <Button
                        type="button"
                        variant="link"
                        className="h-auto p-0 text-primary"
                        disabled={cooldown > 0 || pending}
                        onClick={sendCode}
                    >
                        {cooldown > 0 ? `Kirim ulang kode (${cooldown})` : "Kirim ulang kode"}
                    </Button>
                    <Button
                        type="button"
                        variant="link"
                        className="h-auto p-0 text-muted-foreground"
                        onClick={() => {
                            setStep("nik");
                            setError(null);
                        }}
                    >
                        Ganti NIK
                    </Button>
                </div>

                <p className="mt-8 text-sm text-muted-foreground">
                    Jangan bagikan kode ini kepada siapa pun, termasuk petugas.
                </p>
            </div>
        );
    }

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                if (nik.length === NIK_LENGTH && !pending) sendCode();
            }}
        >
            <h1 className="text-[40px] font-bold leading-[1.1] tracking-[-0.03em]">Masuk dengan NIK.</h1>
            <p className="mt-3 text-muted-foreground">
                Masukkan {NIK_LENGTH} angka NIK yang Anda daftarkan. Kode verifikasi akan muncul sebagai notifikasi.
            </p>

            <div className="mt-8">
                <div className="mb-2 flex items-baseline justify-between">
                    <Label htmlFor="nik" className="text-sm font-medium">
                        NIK
                    </Label>
                    <span className="text-sm text-muted-foreground" aria-hidden="true">
            {nik.length}/{NIK_LENGTH}
          </span>
                </div>
                <Input
                    id="nik"
                    name="nik"
                    value={nik}
                    onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, NIK_LENGTH))}
                    inputMode="numeric"
                    autoComplete="off"
                    autoFocus
                    aria-invalid={!!error}
                    aria-describedby="nik-error"
                    className="h-14 rounded-2xl px-4 text-xl tracking-wider md:text-xl"
                />
                <p id="nik-error" role="alert" className="mt-2 min-h-5 text-sm text-destructive">
                    {error}
                </p>
            </div>

            <Button
                type="submit"
                size="lg"
                className="mt-4 h-12 w-full rounded-full text-[17px] font-normal"
                disabled={nik.length !== NIK_LENGTH || pending}
            >
                {pending ? "Mengirim kode…" : "Lanjut"}
            </Button>

            <p className="mt-8 text-sm text-muted-foreground">
                NIK tidak ditemukan? Hubungi pendamping program atau kantor desa setempat.
            </p>
        </form>
    );
}