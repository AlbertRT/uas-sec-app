import { randomInt } from "node:crypto";
import { prisma } from "./prisma";
import { getOtpDelivery, getSecurityMode } from "./security-mode";
import { protectOtp, safeEqual } from "./crypto";
import { audit } from "./audit";

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const MAX_REQUESTS_PER_10_MIN = 3;

const maskPhone = (p: string) => `${p.slice(0, 4)}****${p.slice(-2)}`;

export type IssueResult = { ok: true; devCode?: string } | { ok: false; error: string };
export type CheckResult = { ok: true } | { ok: false; error: string };

/** Buat OTP untuk sebuah nomor ponsel. Dipakai oleh /daftar dan /masuk. */
export async function issueOtp(phone: string): Promise<IssueResult> {
    const mode = await getSecurityMode();

    if (mode === "secure") {
        const recent = await prisma.otp.count({
            where: { phone, createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
        });
        if (recent >= MAX_REQUESTS_PER_10_MIN) {
            await audit("OTP_RATE_LIMITED", { level: "WARN", detail: maskPhone(phone) });
            return { ok: false, error: "Terlalu banyak permintaan kode. Coba lagi beberapa menit lagi." };
        }
        await prisma.otp.updateMany({ where: { phone, used: false }, data: { used: true } });
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await prisma.otp.create({
        data: { phone, code: await protectOtp(code, phone), expiresAt: new Date(Date.now() + OTP_TTL_MS) },
    });

    // A09 (vulnerable): kode OTP tertulis di log server. Di mode secure OTP tidak pernah dicatat.
    if (mode === "vulnerable") console.log(`[OTP] ${phone}: ${code}`);

    // Cara pengiriman diatur admin di /admin/settings.
    if ((await getOtpDelivery()) === "screen") return { ok: true, devCode: code };
    console.warn("[OTP] pengiriman SMS dipilih, tetapi belum ada penyedia SMS yang disambungkan.");
    return { ok: true };
}

/** Cek OTP terbaru yang masih berlaku. Kalau cocok, OTP langsung ditandai terpakai. */
export async function checkOtp(phone: string, code: string): Promise<CheckResult> {
    const mode = await getSecurityMode();

    const otp = await prisma.otp.findFirst({
        where: { phone, used: false, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "desc" },
    });
    if (!otp) return { ok: false, error: "Kode kedaluwarsa. Kirim ulang kode." };
    if (mode === "secure" && otp.attempts >= MAX_ATTEMPTS) {
        await audit("OTP_LOCKED", { level: "WARN", detail: maskPhone(phone) });
        return { ok: false, error: "Terlalu banyak percobaan. Kirim ulang kode." };
    }

    if (!safeEqual(otp.code, await protectOtp(code, phone))) {
        if (mode === "secure") {
            await prisma.otp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
        }
        return { ok: false, error: "Kode salah. Coba lagi." };
    }

    await prisma.otp.update({ where: { id: otp.id }, data: { used: true } });
    return { ok: true };
}