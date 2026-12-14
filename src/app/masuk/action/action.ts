"use server";

import { prisma } from "@/lib/prisma";
import { getSecurityMode } from "@/lib/security-mode";
import { protectId } from "@/lib/crypto";
import { checkOtp, issueOtp, type IssueResult } from "@/lib/otp";
import { createSession } from "@/lib/session";
import { audit, auditLoginFailure } from "@/lib/audit";
import { NIK_RE, OTP_RE } from "@/lib/registration";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function requestOtp(nik: string): Promise<IssueResult> {
    if (!NIK_RE.test(nik)) return { ok: false, error: "NIK harus terdiri dari 16 angka." };

    const mode = await getSecurityMode();
    const key = await protectId(nik, "nik");
    const recipient = await prisma.recipient.findUnique({ where: { nik: key }, select: { phone: true } });

    if (!recipient) {
        await audit("OTP_REQUEST_UNKNOWN_ID", { level: "WARN", actor: key });
        // secure: balasan sama persis, supaya orang lain tidak bisa mengecek NIK yang terdaftar.
        // A07 (vulnerable): pesan berbeda membocorkan NIK yang terdaftar.
        return mode === "vulnerable" ? { ok: false, error: "NIK tidak ditemukan." } : { ok: true };
    }
    return issueOtp(recipient.phone);
}

export async function verifyOtp(nik: string, code: string): Promise<ActionResult> {
    const failed = { ok: false, error: "Kode salah atau sudah kedaluwarsa. Coba lagi." } as const;
    if (!NIK_RE.test(nik) || !OTP_RE.test(code)) return failed;

    const key = await protectId(nik, "nik");
    const recipient = await prisma.recipient.findUnique({ where: { nik: key }, select: { phone: true, accountId: true } });
    if (!recipient) {
        await auditLoginFailure(key, "USER");
        return failed;
    }

    const otp = await checkOtp(recipient.phone, code);
    if (!otp.ok) {
        await auditLoginFailure(key, "USER");
        return failed; // satu pesan untuk semua kegagalan
    }

    await createSession(recipient.accountId);
    await audit("LOGIN_SUCCESS", { actor: key, detail: "USER" });
    return { ok: true };
}