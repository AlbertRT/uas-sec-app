"use server";

import { prisma } from "@/lib/prisma";
import { getSecurityMode } from "@/lib/security-mode";
import { protectId } from "@/lib/crypto";
import { checkOtp, issueOtp, type IssueResult } from "@/lib/otp";
import { createSession } from "@/lib/session";
import { NIK_RE, OTP_RE } from "@/lib/registration";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function requestOtp(nik: string): Promise<IssueResult> {
    console.log(nik)
    if (!NIK_RE.test(nik)) return { ok: false, error: "NIK harus terdiri dari 16 angka." };

    const mode = await getSecurityMode();
    const recipient = await prisma.recipient.findUnique({
        where: { nik: await protectId(nik, "nik") },
        select: { phone: true },
    });

    if (!recipient) {
        // secure: balasan sama persis, supaya orang lain tidak bisa mengecek NIK yang terdaftar.
        return mode === "vulnerable" ? { ok: false, error: "NIK tidak ditemukan." } : { ok: true };
    }
    return issueOtp(recipient.phone);
}

export async function verifyOtp(nik: string, code: string): Promise<ActionResult> {
    const failed = { ok: false, error: "Kode salah atau sudah kedaluwarsa. Coba lagi." } as const;
    if (!NIK_RE.test(nik) || !OTP_RE.test(code)) return failed;

    const recipient = await prisma.recipient.findUnique({
        where: { nik: await protectId(nik, "nik") },
        select: { phone: true, accountId: true },
    });
    if (!recipient) return failed;

    const otp = await checkOtp(recipient.phone, code);
    if (!otp.ok) return failed; // satu pesan untuk semua kegagalan

    await createSession(recipient.accountId);
    return { ok: true };
}