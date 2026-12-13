export type Status = "DALAM_PENGECEKAN" | "DIPROSES" | "DITERIMA" | "DITOLAK";
export type AidKind = "TUNAI" | "SEMBAKO" | "BEASISWA" | "LAINNYA";

export const statusLabel: Record<Status, string> = {
    DALAM_PENGECEKAN: "Dalam pengecekan",
    DIPROSES: "Diproses",
    DITERIMA: "Diterima",
    DITOLAK: "Ditolak",
};

export const aidLabel: Record<AidKind, string> = {
    TUNAI: "Uang tunai",
    SEMBAKO: "Paket sembako",
    BEASISWA: "Beasiswa",
    LAINNYA: "Bantuan lainnya",
};

export const formatDate = (d: Date) =>
    new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    }).format(d);

export const formatShortDate = (d: Date) =>
    new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    }).format(d);