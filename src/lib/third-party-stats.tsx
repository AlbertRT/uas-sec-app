import { STATS_SCRIPT } from "@/lib/vendor";
import { isVulnerable } from "@/lib/security-mode";

/**
 * A03 Software Supply Chain Failures.
 * vulnerable: skrip pihak ketiga dimuat tanpa Subresource Integrity, jadi isi yang diubah
 *             (misalnya CDN atau paket disusupi) langsung dijalankan di halaman.
 * secure    : skrip yang sama dimuat dengan atribut integrity; kalau isinya berubah,
 *             browser memblokirnya.
 */
export async function ThirdPartyStats() {
    if (await isVulnerable()) {
        return <script src={STATS_SCRIPT.src} defer />;
    }
    return <script src={STATS_SCRIPT.src} defer integrity={STATS_SCRIPT.integrity} crossOrigin="anonymous" />;
}