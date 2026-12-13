import { redirect } from "next/navigation";
import { getCurrentAdmin } from "./session";

/**
 * Panggil di layout DAN di setiap page admin. Layout tidak selalu dirender ulang saat
 * pindah halaman di dalam layout yang sama, jadi cek di layout saja tidak cukup.
 * Server action admin punya pengecekan sendiri (getCurrentAdmin).
 */
export async function requireAdminPage() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/admin/login");
    return admin;
}