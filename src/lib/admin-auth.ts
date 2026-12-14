import { redirect } from "next/navigation";
import { audit } from "./audit";
import { getCurrentAdmin } from "./session";
import { isVulnerable } from "./security-mode";

/**
 * Panggil di layout DAN di setiap page admin (layout tidak selalu dirender ulang saat pindah halaman).
 *
 * A01 (vulnerable): pengecekan dilewati, halaman admin terbuka untuk siapa saja.
 * `strict: true` selalu memeriksa, dipakai untuk halaman yang tidak ikut didemokan
 * (pengaturan dan log), supaya mode tidak bisa diubah oleh orang yang belum login.
 */
export async function requireAdminPage(opts: { strict?: boolean } = {}) {
    if (!opts.strict && (await isVulnerable())) return null;

    const admin = await getCurrentAdmin();
    if (!admin) {
        await audit("ACCESS_DENIED", { level: "WARN", actor: "anonymous", detail: "halaman admin tanpa sesi admin" });
        redirect("/admin/login");
    }
    return admin;
}