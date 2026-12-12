"use server";

import { randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getSecurityMode } from "@/lib/security-mode";
import { protectId, protectOtp, safeEqual } from "@/lib/crypto";
import { OTP_RE, PHONE_RE, validateAll, type RegistrationData } from "@/lib/registration";

export type OtpResult = { ok: true; devCode?: string } | { ok: false; error: string };
export type ActionResult = { ok: true } | { ok: false; error: string };

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const MAX_REQUESTS_PER_10_MIN = 3;

export async function requestPhoneOtp(phone: string): Promise<OtpResult> {
    if (!PHONE_RE.test(phone)) return { ok: false, error: "Nomor ponsel tidak valid." };
    const mode = await getSecurityMode();

    if (mode === "secure") {
        // Batasi permintaan kode, dan matikan kode lama yang belum dipakai.
        const recent = await prisma.otp.count({
            where: { phone, createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
        });
        if (recent >= MAX_REQUESTS_PER_10_MIN) {
            return { ok: false, error: "Terlalu banyak permintaan kode. Coba lagi beberapa menit lagi." };
        }
        await prisma.otp.updateMany({ where: { phone, used: false }, data: { used: true } });
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await prisma.otp.create({
        data: { phone, code: await protectOtp(code, phone), expiresAt: new Date(Date.now() + OTP_TTL_MS) },
    });

    // Belum ada pengiriman SMS: kode hanya ditampilkan untuk pengembangan/demo.
    if (process.env.SHOW_DEV_OTP === "true") {
        console.log(`[OTP] ${phone}: ${code}`);
        return { ok: true, devCode: code };
    }
    return { ok: true };
}

export async function submitRegistration(data: RegistrationData, code: string): Promise<ActionResult> {
    const mode = await getSecurityMode();

    if (mode === "secure" && Object.keys(validateAll(data)).length > 0) {
        return { ok: false, error: "Data belum lengkap atau tidak valid." };
    }
    if (!OTP_RE.test(code)) return { ok: false, error: "Kode tidak valid." };

    const otp = await prisma.otp.findFirst({
        where: { phone: data.phone, used: false, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "desc" },
    });
    if (!otp) return { ok: false, error: "Kode kedaluwarsa. Kirim ulang kode." };
    if (mode === "secure" && otp.attempts >= MAX_ATTEMPTS) {
        return { ok: false, error: "Terlalu banyak percobaan. Kirim ulang kode." };
    }

    if (!safeEqual(otp.code, await protectOtp(code, data.phone))) {
        if (mode === "secure") {
            await prisma.otp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
        }
        return { ok: false, error: "Kode salah. Coba lagi." };
    }
    await prisma.otp.update({ where: { id: otp.id }, data: { used: true } });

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