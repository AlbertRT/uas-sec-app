# Mode vulnerable (OWASP Top 10) - Bansos Kita

Aplikasi punya dua mode yang diatur di `/admin/settings`: **secure** (default) dan **vulnerable**
(kerentanan sengaja diaktifkan untuk demo). Mode disimpan di tabel `settings`, dibaca di server lewat
`getSecurityMode()`, dan hanya bisa aktif kalau `ALLOW_VULNERABLE_MODE=true`.

## Aturan keselamatan
- Pakai database khusus lab dan data contoh. Jangan pernah data asli.
- Jalankan di localhost atau jaringan lab. Jangan deploy ke server publik dengan mode vulnerable menyala.
- Biarkan `ALLOW_VULNERABLE_MODE=false` kecuali sedang demo.
- Pencarian rentan di dashboard bisa menjalankan SQL sembarang di databasemu (termasuk yang merusak data).
  Itu alasan database lab terpisah.
- Mengganti mode menghapus semua data pendaftar (hash dan plaintext tidak saling terbaca).

## Pemasangan
1. `npx prisma migrate dev --name add_audit_log` (tabel `audit_logs` baru)
2. Isi `.env`: `ALLOW_VULNERABLE_MODE="true"`, `SESSION_SECRET`, `IDENTIFIER_PEPPER`
3. `npx prisma db seed`, jalankan app, login admin, buka `/admin/settings`

## Peta kerentanan

| OWASP | Mode vulnerable | Mode secure | Lokasi kode |
|---|---|---|---|
| A01 | Halaman admin dan `updateRecipient` tanpa cek admin; `/api/recipients/[id]` tanpa cek pemilik (IDOR) | Cek sesi + role di server; user hanya data sendiri | `lib/admin-auth.ts`, `app/admin/actions.ts`, `app/api/recipients/[id]/route.ts` |
| A02 | `/api/debug/config` terbuka; cookie tanpa HttpOnly/SameSite; CORS `*` | Debug 404; cookie aman; tanpa CORS terbuka | `app/api/debug/config/route.ts`, `lib/session.ts`, route API |
| A03 | Skrip pihak ketiga tanpa SRI | Skrip yang sama dengan `integrity` | `components/home/third-party-stats.tsx`, `lib/vendor.ts`, `public/third-party/stats.js` |
| A04 | NIK/KK/OTP plaintext | HMAC-SHA256 + pepper; password bcrypt | `lib/crypto.ts` |
| A05 | SQL dari string concat; nama dirender sebagai HTML; tanpa validasi server | Query terparameter; React escape; validasi server | `lib/admin-data.ts`, `components/admin/recipients-table.tsx`, `app/daftar/actions.ts` |
| A07 | Pesan login berbeda; tanpa rate limit; sesi = user id polos tanpa expiry | Pesan seragam; rate limit; cookie HMAC 8 jam; OTP hash + 5 percobaan | `app/admin/actions.ts`, `app/masuk/actions.ts`, `lib/session.ts`, `lib/otp.ts` |
| A09 | Tanpa audit log; kredensial dan OTP di console | Audit log DB + alert brute force; tanpa data sensitif | `lib/audit.ts`, `/admin/logs` |
| A10 | Pesan error DB dan stack trace ke client | Pesan generik + kode referensi; detail di log | `lib/errors.ts` |

A06 (Insecure Design) dan A08 (Software or Data Integrity Failures) tidak dicakup.

## Cara mengamati (tanpa skrip serangan)
- **A01:** buka `/admin/dashboard` di jendela privat tanpa login; di `/pendaftar` klik "Lihat data saya (JSON)" lalu ganti id di URL dengan id pendaftar lain.
- **A02:** buka `/api/debug/config`; lihat flag cookie `session` dan header `Access-Control-Allow-Origin` di DevTools.
- **A03:** ubah teks di `public/third-party/stats.js`, muat ulang beranda di tiap mode (secure memblokir karena hash tidak cocok; hitung ulang hash di `lib/vendor.ts` untuk mengembalikan).
- **A05:** di kolom cari dashboard masukkan satu tanda kutip tunggal dan perhatikan error-nya; daftar dengan nama berisi tag HTML lalu lihat dashboard.
- **A07:** bandingkan pesan salah-username vs salah-password; coba banyak percobaan berturut-turut; lihat nilai cookie `session`.
- **A09:** bandingkan halaman `/admin/logs` di kedua mode dan isi console server saat login.
- **A10:** picu error pencarian lalu bandingkan pesan yang tampil; lihat body JSON error dari `/api/recipients/[id]`.