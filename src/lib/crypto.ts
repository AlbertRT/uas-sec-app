import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { getSecurityMode } from "./security-mode";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;

function pepper(): string {
    const p = process.env.IDENTIFIER_PEPPER;
    if (!p || p.length < 32) throw new Error("IDENTIFIER_PEPPER belum di-set (minimal 32 karakter).");
    return p;
}
const hmac = (message: string) => createHmac("sha256", pepper()).update(message).digest("hex");

/**
 * NIK / nomor KK.
 * secure     : HMAC-SHA256 dengan pepper rahasia. Deterministik, jadi tetap bisa dicari
 *              (WHERE nik = ...), tapi tidak bisa dibalik dan tidak bisa ditebak tanpa pepper.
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

/** Password admin: scrypt + salt acak, di kedua mode. */
export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await scryptAsync(password, salt, 64);
    return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
    const [scheme, saltHex, keyHex] = stored.split("$");
    if (scheme !== "scrypt" || !saltHex || !keyHex) return false;
    const key = await scryptAsync(password, Buffer.from(saltHex, "hex"), 64);
    return safeEqual(key.toString("hex"), keyHex);
}