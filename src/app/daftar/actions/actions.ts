"use server";

import { prisma } from "@/lib/prisma";
import { getSecurityMode } from "@/lib/security-mode";
import { protectId } from "@/lib/crypto";
import { checkOtp, issueOtp } from "@/lib/otp";
import { OTP_RE, PHONE_RE, validateAll, type RegistrationData } from "@/lib/registration";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function requestPhoneOtp(phone: string) {
    if (!PHONE_RE.test(phone)) return { ok: false, error: "Nomor ponsel tidak valid." } as const;
    return issueOtp(phone);
}

export async function submitRegistration(data: RegistrationData, code: string): Promise<ActionResult> {
    const mode = await getSecurityMode();

    if (mode === "secure" && Object.keys(validateAll(data)).length > 0) {
        return { ok: false, error: "Data belum lengkap atau tidak valid." };
    }
    if (!OTP_RE.test(code)) return { ok: false, error: "Kode tidak valid." };

    const otp = await checkOtp(data.phone, code);
    if (!otp.ok) return otp;

    // Cek duplikat NIK baru dilakukan setelah OTP valid (anti-enumerasi).
    const nik = await protectId(data.nik, "nik");
    const kk = await protectId(data.kk, "kk");
    try {
        await prisma.user.create({
            data: {
                userId: nik,
                password: null,
                role: "USER",
                recipient: {
                    create: {
                        nik,
                        kk,
                        fullName: data.fullName.trim(),
                        city: data.city.trim(),
                        district: data.district.trim(),
                        village: data.village.trim(),
                        phone: data.phone,
                    },
                },
            },
        });
    } catch (e) {
        if (typeof e === "object" && e !== null && "code" in e && e.code === "P2002") {
            return { ok: false, error: "NIK ini sudah terdaftar. Silakan masuk." };
        }
        throw e;
    }
    return { ok: true };
}