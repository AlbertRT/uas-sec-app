import { Card } from "@/components/ui/card";

const items = [
    {
        id: "A01", title: "Broken Access Control",
        vulnerable: [
            "Halaman admin dan aksi ubah data bisa dipakai tanpa login (pengecekan otorisasi dilewati).",
            "GET /api/recipients/[id] tidak mengecek pemilik data (IDOR) dan mengembalikan record utuh.",
        ],
        secure: "Sesi dan role dicek di server pada setiap halaman, action, dan API. Pengguna hanya bisa membaca datanya sendiri.",
    },
    {
        id: "A02", title: "Security Misconfiguration",
        vulnerable: [
            "Endpoint /api/debug/config membuka konfigurasi server.",
            "Cookie sesi tanpa HttpOnly dan SameSite.",
            "CORS terbuka (*) di API.",
        ],
        secure: "Endpoint debug mengembalikan 404, cookie HttpOnly + SameSite, CORS tidak dibuka. Password admin bawaan tetap harus diganti sebelum dipakai sungguhan.",
    },
    {
        id: "A03", title: "Software Supply Chain Failures",
        vulnerable: ["Skrip pihak ketiga dimuat tanpa Subresource Integrity, jadi isi yang diubah langsung dijalankan di halaman."],
        secure: "Skrip yang sama dimuat dengan atribut integrity (SRI). Kalau file diubah, browser memblokirnya.",
    },
    {
        id: "A04", title: "Cryptographic Failures (sudah tercakup)",
        vulnerable: ["NIK, nomor KK, dan OTP disimpan sebagai plaintext."],
        secure: "NIK, KK, dan OTP disimpan sebagai HMAC-SHA256 dengan pepper rahasia. Password admin memakai bcrypt.",
    },
    {
        id: "A05", title: "Injection",
        vulnerable: [
            "Pencarian di dashboard menyambung input langsung ke SQL (SQL injection).",
            "Nama pendaftar dirender sebagai HTML mentah di dashboard (stored XSS).",
            "Validasi input di server dilewati.",
        ],
        secure: "Query terparameter lewat Prisma, output di-escape oleh React, input divalidasi di server.",
    },
    {
        id: "A07", title: "Authentication Failures",
        vulnerable: [
            "Pesan login berbeda untuk username/NIK tidak ada dan password salah.",
            "Tanpa batas percobaan login dan OTP.",
            "Cookie sesi berupa user id polos (bisa dipalsukan) dan tanpa kedaluwarsa.",
        ],
        secure: "Pesan seragam, pembatasan percobaan, cookie bertanda tangan HMAC berlaku 8 jam, OTP di-hash dengan maksimal 5 percobaan.",
    },
    {
        id: "A09", title: "Security Logging and Alerting Failures",
        vulnerable: ["Tidak ada audit log maupun alert.", "Username, password, dan OTP tertulis di log server."],
        secure: "Audit log di database, alert dugaan brute force, halaman Log, dan data sensitif tidak dicatat.",
    },
    {
        id: "A10", title: "Mishandling of Exceptional Conditions",
        vulnerable: ["Pesan error database dan stack trace dikirim ke client."],
        secure: "Pesan generik dengan kode referensi, detail hanya di log server.",
    },
];

export function VulnCatalog() {
    return (
        <section className="mt-14" aria-labelledby="katalog">
            <h2 id="katalog" className="text-[28px] font-bold tracking-[-0.025em]">Katalog kerentanan</h2>
            <p className="mt-2 text-muted-foreground">
                Apa yang berbeda antara kedua mode. A06 dan A08 tidak dicakup di aplikasi ini.
            </p>
            <div className="mt-5 space-y-3">
                {items.map((i) => (
                    <Card key={i.id} className="gap-0 rounded-3xl border-0 bg-muted p-6 shadow-none">
                        <div className="flex items-baseline gap-3">
                            <span className="text-sm font-semibold text-primary">{i.id}</span>
                            <h3 className="text-lg font-semibold tracking-[-0.01em]">{i.title}</h3>
                        </div>
                        <p className="mt-3 text-sm font-medium">Mode vulnerable</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                            {i.vulnerable.map((v) => (
                                <li key={v}>{v}</li>
                            ))}
                        </ul>
                        <p className="mt-3 text-sm font-medium">Mode secure</p>
                        <p className="mt-1 text-sm text-muted-foreground">{i.secure}</p>
                    </Card>
                ))}
            </div>
        </section>
    );
}