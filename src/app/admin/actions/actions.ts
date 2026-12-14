"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
    isVulnerable, setOtpDelivery, setSecurityMode, vulnerableModeAllowed,
    type OtpDelivery, type SecurityMode,
} from "@/lib/security-mode";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { createSession, destroySession, getCurrentAdmin } from "@/lib/session";
import { clearFailures, isLocked, recordFailure } from "@/lib/rate-limit";
import { audit, auditLoginFailure } from "@/lib/audit";
import { toClientError } from "@/lib/errors";
import type { AidKind, Status } from "@/lib/labels";
import { validateRecipientEdit } from "@/lib/registration";
import { canChangeStatus, hasAid, STATUS_LEVEL } from "@/lib/status-flow";

export type ActionResult = { ok: true } | { ok: false; error: string };

// ---------- login / logout ----------

// Dipakai saat username tidak ditemukan, supaya waktu respons sama dengan username yang ada.
let dummy: Promise<string> | null = null;
const dummyHash = () => (dummy ??= hashPassword("dummy-password"));

export async function loginAdmin(username: string, password: string): Promise<ActionResult> {
    const generic = { ok: false, error: "Username atau password salah." } as const;
    if (typeof username !== "string" || typeof password !== "string") return generic;
    if (!username.trim() || !password || username.length > 100 || password.length > 200) return generic;

    const vulnerable = await isVulnerable();
    const key = username.trim().toLowerCase();

    if (vulnerable) {
        // A09 (vulnerable): kredensial tertulis di log server.
        console.log(`[login] username=${username} password=${password}`);
    } else if (isLocked(key)) {
        await audit("LOGIN_LOCKED", { level: "WARN", actor: key, detail: "ADMIN" });
        return { ok: false, error: "Terlalu banyak percobaan. Coba lagi dalam beberapa menit." };
    }

    const user = await prisma.user.findUnique({
        where: { userId: username.trim() },
        select: { id: true, password: true, role: true },
    });

    if (vulnerable) {
        // A07 (vulnerable): pesan berbeda membocorkan username yang valid, dan tidak ada batas percobaan.
        if (!user || user.role !== "ADMIN") return { ok: false, error: "Username tidak ditemukan." };
        if (!user.password || !(await verifyPassword(password, user.password))) return { ok: false, error: "Password salah." };
    } else {
        const valid = await verifyPassword(password, user?.password ?? (await dummyHash()));
        if (!user || user.role !== "ADMIN" || !user.password || !valid) {
            recordFailure(key);
            await auditLoginFailure(key, "ADMIN");
            return generic; // satu pesan untuk semua kegagalan
        }
        clearFailures(key);
    }

    await createSession(user.id);
    await audit("LOGIN_SUCCESS", { actor: key, detail: "ADMIN" });
    return { ok: true };
}

export async function logoutAdmin() {
    await destroySession();
    redirect("/admin/login");
}

// ---------- ubah data, status & bantuan ----------

export type AidInput = {
    type: AidKind;
    description?: string;
    queueNumber: number;
    pickupDate: string | null; // "YYYY-MM-DD"
    pickupLocation: string;
};

export type RecipientUpdate = {
    id: string;
    status: Status;
    fullName: string;
    phone: string;
    city: string;
    district: string;
    village: string;
    aids: AidInput[];
};

const STATUSES: readonly string[] = ["DALAM_PENGECEKAN", "DIPROSES", "DITERIMA", "DITOLAK"];
const AID_TYPES: readonly string[] = ["TUNAI", "SEMBAKO", "BEASISWA", "LAINNYA"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function updateRecipient(input: RecipientUpdate): Promise<ActionResult> {
    // Server action bisa dipanggil langsung tanpa lewat halaman, jadi dicek di sini juga.
    // A01 (vulnerable): pengecekan admin dilewati.
    const vulnerable = await isVulnerable();
    const admin = await getCurrentAdmin();
    if (!admin && !vulnerable) {
        await audit("ACCESS_DENIED", { level: "WARN", actor: "anonymous", detail: "updateRecipient tanpa sesi admin" });
        return { ok: false, error: "Sesi admin berakhir. Silakan masuk lagi." };
    }

    const { id, status } = input;
    if (typeof id !== "string" || !STATUSES.includes(status)) return { ok: false, error: "Data tidak valid." };

    const personal = {
        fullName: String(input.fullName ?? "").trim(),
        phone: String(input.phone ?? "").trim(),
        city: String(input.city ?? "").trim(),
        district: String(input.district ?? "").trim(),
        village: String(input.village ?? "").trim(),
    };
    if (Object.keys(validateRecipientEdit(personal)).length > 0) {
        return { ok: false, error: "Data pendaftar belum lengkap atau tidak valid." };
    }

    // Bantuan hanya berlaku untuk status DITERIMA dan DIPROSES.
    const aids = hasAid(status) && Array.isArray(input.aids) ? input.aids : [];
    const seen = new Set<string>();
    for (const a of aids) {
        if (!AID_TYPES.includes(a.type) || seen.has(a.type)) return { ok: false, error: "Jenis bantuan tidak valid." };
        seen.add(a.type);
        if (!Number.isInteger(a.queueNumber) || a.queueNumber < 1 || a.queueNumber > 100000) {
            return { ok: false, error: "Nomor urut tidak valid." };
        }
        if (a.pickupDate !== null && (!DATE_RE.test(a.pickupDate) || Number.isNaN(Date.parse(a.pickupDate)))) {
            return { ok: false, error: "Tanggal ambil tidak valid." };
        }
        if (a.pickupLocation.length > 200 || (a.description?.length ?? 0) > 200) {
            return { ok: false, error: "Teks terlalu panjang (maksimal 200 karakter)." };
        }
        if (a.type === "LAINNYA" && !a.description?.trim()) {
            return { ok: false, error: "Isi keterangan untuk bantuan lainnya." };
        }
    }

    try {
        const result = await prisma.$transaction(async (tx) => {
            const current = await tx.recipient.findUnique({ where: { id }, select: { status: true } });
            if (!current) return { ok: false, error: "Data pendaftar tidak ditemukan." } as const;
            const from = current.status as Status;

            // 1) Alur status: hanya tetap atau naik satu tahap, dan DITOLAK final.
            if (!canChangeStatus(from, status)) {
                return {
                    ok: false,
                    error:
                        from === "DITOLAK"
                            ? "Pendaftaran yang ditolak tidak bisa diubah lagi."
                            : STATUS_LEVEL[status] < STATUS_LEVEL[from]
                                ? "Status tidak bisa dikembalikan ke tahap sebelumnya."
                                : "Status hanya bisa naik satu tahap sekali jalan.",
                } as const;
            }

            // 2) Data (nama, ponsel, alamat, bantuan) hanya boleh diubah selama DALAM_PENGECEKAN.
            const dataEditable = from === "DALAM_PENGECEKAN";
            if (!dataEditable && status === from) {
                return { ok: false, error: "Data pendaftar dengan status ini tidak bisa diubah lagi." } as const;
            }

            // Compare-and-set: update hanya jika status di DB masih sama dengan yang barusan dibaca.
            const res = await tx.recipient.updateMany({
                where: { id, status: from },
                data: dataEditable ? { ...personal, status } : { status },
            });
            if (res.count === 0) {
                return { ok: false, error: "Data baru saja diubah admin lain. Muat ulang halaman lalu coba lagi." } as const;
            }

            if (dataEditable) {
                await tx.aid.deleteMany({ where: { recipientId: id, type: { notIn: aids.map((a) => a.type) } } });
                for (const a of aids) {
                    const data = {
                        description: a.type === "LAINNYA" ? a.description!.trim() : null,
                        queueNumber: a.queueNumber,
                        pickupDate: a.pickupDate ? new Date(`${a.pickupDate}T00:00:00+07:00`) : null,
                        pickupLocation: a.pickupLocation.trim() || null,
                    };
                    await tx.aid.upsert({
                        where: { recipientId_type: { recipientId: id, type: a.type } },
                        update: data,
                        create: { recipientId: id, type: a.type, ...data },
                    });
                }
            }
            return { ok: true, from } as const;
        });
        if (!result.ok) return result;

        await audit(result.from === status ? "RECIPIENT_EDITED" : "STATUS_CHANGED", {
            actor: admin?.userId ?? "anonymous",
            detail: `${id}: ${result.from} -> ${status}`,
        });
    } catch (e) {
        // A10: di mode vulnerable pesan error database ikut dikirim ke client.
        return { ok: false, error: (await toClientError(e, "Gagal menyimpan")).error };
    }

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/bantuan");
    revalidatePath("/pendaftar");
    return { ok: true };
}

// ---------- pengaturan (selalu wajib admin, di kedua mode) ----------

export async function changeSecurityMode(mode: SecurityMode): Promise<ActionResult> {
    const admin = await getCurrentAdmin();
    if (!admin) return { ok: false, error: "Sesi admin berakhir. Silakan masuk lagi." };
    if (mode !== "secure" && mode !== "vulnerable") return { ok: false, error: "Mode tidak valid." };
    if (mode === "vulnerable" && !vulnerableModeAllowed()) {
        return { ok: false, error: "Mode vulnerable dimatikan di server (ALLOW_VULNERABLE_MODE bukan true)." };
    }

    await audit("MODE_CHANGED", { level: "WARN", actor: admin.userId, detail: `-> ${mode}` });

    // Data yang tersimpan di satu mode (hash vs plaintext) tidak bisa dibaca di mode lain,
    // jadi semua data pendaftar dihapus. Akun admin tetap ada.
    await prisma.$transaction([prisma.user.deleteMany({ where: { role: "USER" } }), prisma.otp.deleteMany()]);
    await setSecurityMode(mode);

    revalidatePath("/", "layout");
    return { ok: true };
}

export async function changeOtpDelivery(delivery: OtpDelivery): Promise<ActionResult> {
    const admin = await getCurrentAdmin();
    if (!admin) return { ok: false, error: "Sesi admin berakhir. Silakan masuk lagi." };
    if (delivery !== "screen" && delivery !== "sms") return { ok: false, error: "Pilihan tidak valid." };

    await audit("OTP_DELIVERY_CHANGED", { actor: admin.userId, detail: delivery });
    await setOtpDelivery(delivery);
    return { ok: true };
}