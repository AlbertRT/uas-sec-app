import { randomUUID } from "node:crypto";
import { audit } from "./audit";
import { isVulnerable } from "./security-mode";

/**
 * Ubah exception jadi respons untuk client.
 * A10 (vulnerable): pesan internal (termasuk teks error database) dan stack trace ikut dikirim.
 * secure: pesan generik + kode referensi, detail hanya di log server (gagal tertutup).
 */
export async function toClientError(e: unknown, context: string): Promise<{ error: string; stack?: string }> {
    const err = e instanceof Error ? e : new Error(String(e));

    if (await isVulnerable()) {
        return { error: `${context}: ${err.message}`, stack: err.stack };
    }

    const ref = randomUUID().slice(0, 8);
    console.error(`[${ref}] ${context}`, err);
    await audit("UNHANDLED_ERROR", { level: "WARN", detail: `${context} ref=${ref}` });
    return { error: `Terjadi kesalahan pada server. Kode referensi: ${ref}` };
}