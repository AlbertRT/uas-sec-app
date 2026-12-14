import { headers } from "next/headers";
import { prisma } from "./prisma";
import { isVulnerable } from "./security-mode";

export type AuditLevel = "INFO" | "WARN" | "ALERT";

// Buang baris baru supaya penyerang tidak bisa menyisipkan entri log palsu (log injection).
const clean = (v: string | null | undefined, max: number) => (v ? v.replace(/[\r\n\t]+/g, " ").slice(0, max) : null);

async function clientIp() {
    try {
        const h = await headers();
        return clean(h.get("x-forwarded-for")?.split(",")[0].trim() ?? h.get("x-real-ip") ?? "unknown", 64);
    } catch {
        return null;
    }
}

/**
 * Catat kejadian keamanan.
 * A09 (vulnerable): tidak ada pencatatan sama sekali.
 * secure: dicetak sebagai JSON ke console dan disimpan ke tabel audit_logs.
 * Kegagalan menulis log tidak boleh menggagalkan request.
 */
export async function audit(event: string, opts: { level?: AuditLevel; actor?: string | null; detail?: string } = {}) {
    if (await isVulnerable()) return;
    const entry = { level: opts.level ?? "INFO", event, actor: clean(opts.actor, 100), ip: await clientIp(), detail: clean(opts.detail, 500) };
    console.log(JSON.stringify({ ts: new Date().toISOString(), ...entry }));
    try {
        await prisma.auditLog.create({ data: entry });
    } catch (e) {
        console.error("[audit] gagal menulis log", e);
    }
}

const FAIL_THRESHOLD = 5;

/** Catat login gagal dan naikkan ALERT kalau 5 kali gagal dalam 10 menit untuk aktor yang sama. */
export async function auditLoginFailure(actor: string, scope: "ADMIN" | "USER") {
    await audit("LOGIN_FAILED", { level: "WARN", actor, detail: scope });
    if (await isVulnerable()) return;
    try {
        const count = await prisma.auditLog.count({
            where: { event: "LOGIN_FAILED", actor: clean(actor, 100), createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
        });
        if (count === FAIL_THRESHOLD) {
            await audit("BRUTE_FORCE_SUSPECTED", { level: "ALERT", actor, detail: `${count} login gagal dalam 10 menit (${scope})` });
        }
    } catch (e) {
        console.error("[audit] gagal menghitung login gagal", e);
    }
}