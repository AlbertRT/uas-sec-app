import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { getSecurityMode } from "./security-mode";

const BCRYPT_COST = 12;

function pepper(): string {
    const p = process.env.IDENTIFIER_PEPPER;
    if (!p || p.length < 32) throw new Error("IDENTIFIER_PEPPER belum di-set (minimal 32 karakter).");
    return p;
}
const hmac = (message: string) => createHmac("sha256", pepper()).update(message).digest("hex");

/**
 * NIK / nomor KK.
 * secure     : HMAC-SHA256 dengan pepper rahasia. Deterministik, jadi tetap bisa dicari
 *              (WHERE nik = ...). bcrypt tidak bisa dipakai di sini karena salt acaknya
 *              membuat hash NIK yang sama selalu berbeda, sehingga tidak bisa di-query.
 * vulnerable : disimpan apa adanya.
 */
export async function protectId(value: string, kind: "nik" | "kk"): Promise<string> {
    return (await getSecurityMode()) === "vulnerable" ? value : hmac(`${kind}:${value}`);
}

/** OTP diikat ke nomor ponsel supaya hash-nya tidak bisa dipakai ulang di nomor lain. */
export async function protectOtp(code: string, phone: string): Promise<string> {
    return (await getSecurityMode()) === "vulnerable" ? code : hmac(`otp:${phone}:${code}`);
}

export function safeEqual(a: string, b: string): boolean {
    const A = Buffer.from(a);
    const B = Buffer.from(b);
    return A.length === B.length && timingSafeEqual(A, B);
}

/** Password admin: bcrypt (salt acak ikut tersimpan di dalam hash), di kedua mode. */
export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_COST);

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
    if (!/^\$2[aby]\$/.test(stored)) return false; // bukan hash bcrypt (misalnya hash scrypt lama)
    return bcrypt.compare(password, stored);
}