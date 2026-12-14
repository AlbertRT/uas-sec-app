import type { Status } from "./labels";

/**
 * Tahap status. Status hanya boleh tetap di tahap yang sama atau naik SATU tahap,
 * tidak pernah turun.
 *   tahap 0: DALAM_PENGECEKAN dan DITOLAK (setara)
 *   tahap 1: DITERIMA
 *   tahap 2: DIPROSES (tahap akhir)
 *
 * Tambahan:
 *   - DITOLAK final: status dan datanya tidak bisa diubah lagi.
 *   - Data (nama, ponsel, alamat, bantuan) hanya bisa diubah selama DALAM_PENGECEKAN.
 *     Setelah DITERIMA atau DITOLAK datanya terkunci; yang masih boleh hanya menaikkan
 *     status DITERIMA ke DIPROSES. Bantuan harus diisi saat menyimpan status DITERIMA.
 */
export const STATUS_LEVEL: Record<Status, number> = {
    DALAM_PENGECEKAN: 0,
    DITOLAK: 0,
    DITERIMA: 1,
    DIPROSES: 2,
};

/** Urutan tampil di pilihan status. */
export const STATUS_ORDER: Status[] = ["DALAM_PENGECEKAN", "DITOLAK", "DITERIMA", "DIPROSES"];

export const canChangeStatus = (from: Status, to: Status): boolean => {
    if (from === "DITOLAK") return to === "DITOLAK"; // ditolak final
    return STATUS_LEVEL[to] === STATUS_LEVEL[from] || STATUS_LEVEL[to] === STATUS_LEVEL[from] + 1;
};

/** Status tujuan yang boleh dipilih dari status sekarang. */
export const allowedStatuses = (from: Status): Status[] => STATUS_ORDER.filter((s) => canChangeStatus(from, s));

/** Data pendaftar dan bantuannya terkunci untuk semua status selain DALAM_PENGECEKAN. */
export const isDataLocked = (status: Status): boolean => status !== "DALAM_PENGECEKAN";

/** Bantuan hanya berlaku setelah pendaftaran diterima (DITERIMA atau DIPROSES). */
export const hasAid = (status: Status): boolean => STATUS_LEVEL[status] >= 1;