"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { requestPhoneOtp, submitRegistration } from "@/app/daftar/actions/actions";
import {
    emptyRegistration,
    validateContact,
    validatePersonal,
    type FieldErrors,
    type RegistrationData,
} from "@/lib/registration";

type Step = "personal" | "contact" | "verify" | "done";
const STEPS: Step[] = ["personal", "contact", "verify"];
const RESEND_SECONDS = 30;
const inputCls = "h-12 rounded-2xl px-4 text-base md:text-base";

const copy: Record<Exclude<Step, "done">, { title: string; sub: string }> = {
    personal: { title: "Data diri.", sub: "Isi sesuai KTP dan Kartu Keluarga Anda." },
    contact: { title: "Kontak dan alamat.", sub: "Alamat sesuai tempat tinggal Anda sekarang." },
    verify: { title: "Verifikasi nomor ponsel.", sub: "Masukkan kode 6 angka yang kami kirim lewat SMS." },
};

function Field({
                   id, label, hint, error, children,
               }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="mb-2 flex items-baseline justify-between">
                <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
                {hint && <span className="text-sm text-muted-foreground" aria-hidden="true">{hint}</span>}
            </div>
            {children}
            <p id={`${id}-error`} role="alert" className="mt-1.5 min-h-5 text-sm text-destructive">{error}</p>
        </div>
    );
}

export function RegisterFlow({ lenientValidation = false }: { lenientValidation?: boolean }) {
    const [step, setStep] = useState<Step>("personal");
    const [data, setData] = useState<RegistrationData>(emptyRegistration);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [consent, setConsent] = useState(false);
    const [consentError, setConsentError] = useState(false);
    const [code, setCode] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(0);
    const [pending, startTransition] = useTransition();

    useEffect(() => {
        if (cooldown <= 0) return;
        const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    function set<K extends keyof RegistrationData>(key: K, value: string) {
        setData((d) => ({ ...d, [key]: value }));
        setErrors((e) => ({ ...e, [key]: undefined }));
    }
    const digits = (n: number) => (v: string) => v.replace(/\D/g, "").slice(0, n);
    const fieldProps = (id: keyof RegistrationData) => ({
        id, name: id, "aria-invalid": !!errors[id], "aria-describedby": `${id}-error`,
    });

    function sendCode() {
        setFormError(null);
        startTransition(async () => {
            const res = await requestPhoneOtp(data.phone);
            if (!res.ok) return setFormError(res.error);
            setCode("");
            if (res.devCode) {
                toast("Kode verifikasi", {
                    description: `Kode Anda: ${res.devCode}. Berlaku 5 menit.`,
                    duration: 20000,
                });
            }
            setCooldown(RESEND_SECONDS);
            setStep("verify");
        });
    }

    function submit(value: string) {
        setFormError(null);
        startTransition(async () => {
            const res = await submitRegistration(data, value);
            if (!res.ok) {
                setCode("");
                return setFormError(res.error);
            }
            setStep("done");
        });
    }

    function nextFromPersonal(e: React.FormEvent) {
        e.preventDefault();
        const errs = lenientValidation ? {} : validatePersonal(data);
        setErrors(errs);
        if (Object.keys(errs).length === 0) setStep("contact");
    }

    function nextFromContact(e: React.FormEvent) {
        e.preventDefault();
        const errs = lenientValidation ? {} : validateContact(data);
        setErrors(errs);
        setConsentError(!consent);
        if (Object.keys(errs).length === 0 && consent && !pending) sendCode();
    }

    if (step === "done") {
        return (
            <div>
        <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success">
          <Check className="size-7" strokeWidth={3} />
        </span>
                <h1 className="mt-6 text-[40px] font-bold leading-[1.1] tracking-[-0.03em]">Pendaftaran terkirim.</h1>
                <p className="mt-3 text-muted-foreground">
                    Data Anda akan diverifikasi oleh petugas. Hasilnya kami kabari lewat SMS ke nomor {data.phone}.
                </p>
                <Button asChild size="lg" className="mt-8 h-12 w-full rounded-full text-[17px] font-normal">
                    <Link href="/">Kembali ke beranda</Link>
                </Button>
            </div>
        );
    }

    const idx = STEPS.indexOf(step);
    const { title, sub } = copy[step];

    return (
        <div>
            <div className="mb-8">
                <div className="flex gap-1.5" aria-hidden="true">
                    {STEPS.map((s, i) => (
                        <div key={s} className={`h-1 flex-1 rounded-full ${i <= idx ? "bg-primary" : "bg-border"}`} />
                    ))}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">Langkah {idx + 1} dari {STEPS.length}</p>
            </div>

            <h1 className="text-[40px] font-bold leading-[1.1] tracking-[-0.03em]">{title}</h1>
            <p className="mb-8 mt-3 text-muted-foreground">{sub}</p>

            {step === "personal" && (
                <form onSubmit={nextFromPersonal} noValidate>
                    <Field id="fullName" label="Nama lengkap" error={errors.fullName}>
                        <Input {...fieldProps("fullName")} value={data.fullName} onChange={(e) => set("fullName", e.target.value)} autoComplete="name" autoFocus className={inputCls} />
                    </Field>
                    <Field id="nik" label="NIK" hint={`${data.nik.length}/16`} error={errors.nik}>
                        <Input {...fieldProps("nik")} value={data.nik} onChange={(e) => set("nik", digits(16)(e.target.value))} inputMode="numeric" autoComplete="off" className={`${inputCls} tracking-wider`} />
                    </Field>
                    <Field id="kk" label="Nomor Kartu Keluarga" hint={`${data.kk.length}/16`} error={errors.kk}>
                        <Input {...fieldProps("kk")} value={data.kk} onChange={(e) => set("kk", digits(16)(e.target.value))} inputMode="numeric" autoComplete="off" className={`${inputCls} tracking-wider`} />
                    </Field>
                    <Button type="submit" size="lg" className="mt-2 h-12 w-full rounded-full text-[17px] font-normal">Lanjut</Button>
                </form>
            )}

            {step === "contact" && (
                <form onSubmit={nextFromContact} noValidate>
                    <Field id="phone" label="Nomor ponsel" error={errors.phone}>
                        <Input {...fieldProps("phone")} value={data.phone} onChange={(e) => set("phone", digits(13)(e.target.value))} inputMode="tel" autoComplete="tel" placeholder="08123456789" autoFocus className={inputCls} />
                    </Field>
                    <Field id="city" label="Kabupaten / Kota" error={errors.city}>
                        <Input {...fieldProps("city")} value={data.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" className={inputCls} />
                    </Field>
                    <Field id="district" label="Kecamatan" error={errors.district}>
                        <Input {...fieldProps("district")} value={data.district} onChange={(e) => set("district", e.target.value)} className={inputCls} />
                    </Field>
                    <Field id="village" label="Desa / Kelurahan" error={errors.village}>
                        <Input {...fieldProps("village")} value={data.village} onChange={(e) => set("village", e.target.value)} className={inputCls} />
                    </Field>

                    <div className="mb-1 flex items-start gap-3">
                        <Checkbox
                            id="consent"
                            checked={consent}
                            onCheckedChange={(v) => { setConsent(v === true); setConsentError(false); }}
                            aria-invalid={consentError}
                            className="mt-1 size-5"
                        />
                        <Label htmlFor="consent" className="text-sm font-normal leading-snug text-muted-foreground">
                            Saya menyatakan data ini benar dan setuju data saya diproses untuk verifikasi bantuan sosial.
                        </Label>
                    </div>
                    <p role="alert" className="mb-3 mt-1.5 min-h-5 text-sm text-destructive">
                        {consentError ? "Centang pernyataan ini untuk melanjutkan." : formError}
                    </p>

                    <Button type="submit" size="lg" className="h-12 w-full rounded-full text-[17px] font-normal" disabled={pending}>
                        {pending ? "Mengirim kode…" : "Kirim kode verifikasi"}
                    </Button>
                    <Button type="button" variant="link" className="mt-3 h-auto p-0 text-muted-foreground" onClick={() => setStep("personal")}>
                        Kembali
                    </Button>
                </form>
            )}

            {step === "verify" && (
                <div>
                    <p className="mb-6 text-sm text-muted-foreground">Kode dikirim untuk nomor {data.phone}</p>
                    <InputOTP
                        maxLength={6}
                        value={code}
                        onChange={setCode}
                        onComplete={submit}
                        pattern={REGEXP_ONLY_DIGITS}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        disabled={pending}
                        autoFocus
                        aria-label="Kode verifikasi"
                    >
                        <InputOTPGroup className="w-full justify-between">
                            {Array.from({ length: 6 }, (_, i) => (
                                <InputOTPSlot key={i} index={i} className="size-12 rounded-xl border text-xl first:rounded-xl first:border last:rounded-xl" />
                            ))}
                        </InputOTPGroup>
                    </InputOTP>
                    <p role="alert" className="mt-3 min-h-5 text-sm text-destructive">{formError}</p>
                    <div className="mt-4 flex flex-col items-start gap-1">
                        <Button type="button" variant="link" className="h-auto p-0 text-primary" disabled={cooldown > 0 || pending} onClick={sendCode}>
                            {cooldown > 0 ? `Kirim ulang kode (${cooldown})` : "Kirim ulang kode"}
                        </Button>
                        <Button type="button" variant="link" className="h-auto p-0 text-muted-foreground" onClick={() => { setStep("contact"); setFormError(null); }}>
                            Ganti nomor ponsel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}