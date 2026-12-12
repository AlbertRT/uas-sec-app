"use server";

export type ActionResult = { ok: true } | { ok: false; error: string };

const NIK_REGEX = /^\d{16}$/;
const OTP_REGEX = /^\d{6}$/;

export async function requestOtp(nik: string): Promise<ActionResult> {
    if (!NIK_REGEX.test(nik)) {
        return { ok: false, error: "NIK harus terdiri dari 16 angka." };
    }

    // TODO: cari penerima berdasarkan NIK (Prisma/Supabase), buat OTP, kirim SMS
    // ke nomor yang terdaftar, dan batasi percobaan per NIK + per IP (rate limit).
    // Selalu balas { ok: true } walau NIK tidak ditemukan, supaya orang lain
    // tidak bisa mengecek NIK siapa saja yang terdaftar.
    return { ok: true };
}

export async function verifyOtp(nik: string, code: string): Promise<ActionResult> {
    if (!NIK_REGEX.test(nik) || !OTP_REGEX.test(code)) {
        return { ok: false, error: "Kode tidak valid." };
    }

    // TODO: cocokkan kode dengan OTP tersimpan (hash + masa berlaku 5 menit),
    // lalu buat sesi (cookie httpOnly).
    if (process.env.NODE_ENV !== "production" && code === "123456") {
        return { ok: true }; // kode dummy khusus development
    }
    return { ok: false, error: "Kode salah atau sudah kedaluwarsa. Coba lagi." };
}