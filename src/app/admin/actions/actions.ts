"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSecurityMode } from "@/lib/security-mode";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { createSession, destroySession, getCurrentAdmin } from "@/lib/session";
import { clearFailures, isLocked, recordFailure } from "@/lib/rate-limit";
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

    const mode = await getSecurityMode();
    const key = username.trim().toLowerCase();
    if (mode === "secure" && isLocked(key)) {
        return { ok: false, error: "Terlalu banyak percobaan. Coba lagi dalam beberapa menit." };
    }

    const user = await prisma.user.findUnique({
        where: { userId: username.trim() },
        select: { id: true, password: true, role: true },
    });
    const valid = await verifyPassword(password, user?.password ?? (await dummyHash()));

    if (!user || user.role !== "ADMIN" || !user.password || !valid) {
        if (mode === "secure") recordFailure(key);
        return generic; // satu pesan untuk semua kegagalan
    }

    if (mode === "secure") clearFailures(key);
    await createSession(user.id);
    return { ok: true };
}

export async function logoutAdmin() {
    await destroySession();
    redirect("/admin/login");
}

// ---------- ubah status & bantuan ----------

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
    // Dicek di sini juga: server action bisa dipanggil langsung tanpa lewat halaman.
    const admin = await getCurrentAdmin();
    if (!admin) return { ok: false, error: "Sesi admin berakhir. Silakan masuk lagi." };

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
        //    Pada status lain yang tersisa cuma menaikkan status (DITERIMA ke DIPROSES).
        const dataEditable = from === "DALAM_PENGECEKAN";
        if (!dataEditable && status === from) {
            return { ok: false, error: "Data pendaftar dengan status ini tidak bisa diubah lagi." } as const;
        }

        // Compare-and-set: update hanya jika status di DB masih sama dengan yang barusan dibaca,
        // jadi aman walau dua admin menyimpan bersamaan atau action dipanggil langsung.
        const res = await tx.recipient.updateMany({
            where: { id, status: from },
            data: dataEditable ? { ...personal, status } : { status },
        });
        if (res.count === 0) {
            return { ok: false, error: "Data baru saja diubah admin lain. Muat ulang halaman lalu coba lagi." } as const;
        }

        if (dataEditable) {
            // Lepas bantuan yang tidak dipilih lagi, lalu simpan sisanya.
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
        return { ok: true } as const;
    });
    if (!result.ok) return result;

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/bantuan");
    revalidatePath("/pendaftar");
    return { ok: true };
}