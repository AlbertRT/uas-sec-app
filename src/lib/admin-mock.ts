// Data contoh untuk UI admin. Ganti dengan query Prisma saat database disambungkan.
import type { AidKind, Status } from "./labels";

export type AidEntry = {
    type: AidKind;
    description?: string;
    queueNumber: number;
    pickupDate: string | null; // "YYYY-MM-DD"
    pickupLocation: string;
};

export type RecipientRow = {
    id: string;
    fullName: string;
    phone: string;
    village: string;
    district: string;
    city: string;
    status: Status;
    createdAt: string; // ISO
    aids: AidEntry[];
};

export const mockRecipients: RecipientRow[] = [
    {
        id: "r1", fullName: "Sari Wulandari", phone: "081234567801", village: "Cilandak Barat", district: "Cilandak",
        city: "Jakarta Selatan", status: "DITERIMA", createdAt: "2026-11-20T08:15:00+07:00",
        aids: [
            { type: "TUNAI", queueNumber: 12, pickupDate: "2026-12-18", pickupLocation: "Kantor Pos Cilandak" },
            { type: "SEMBAKO", queueNumber: 7, pickupDate: "2026-12-19", pickupLocation: "Balai Kelurahan Cilandak Barat" },
        ],
    },
    {
        id: "r2", fullName: "Budi Santoso", phone: "081234567802", village: "Pasar Minggu", district: "Pasar Minggu",
        city: "Jakarta Selatan", status: "DIPROSES", createdAt: "2026-11-22T10:02:00+07:00", aids: [],
    },
    {
        id: "r3", fullName: "Siti Rahmawati", phone: "081234567803", village: "Sukamaju", district: "Cibeunying",
        city: "Bandung", status: "DALAM_PENGECEKAN", createdAt: "2026-12-01T13:40:00+07:00", aids: [],
    },
    {
        id: "r4", fullName: "Agus Prasetyo", phone: "081234567804", village: "Tegalrejo", district: "Tegalrejo",
        city: "Yogyakarta", status: "DITERIMA", createdAt: "2026-11-18T09:25:00+07:00",
        aids: [{ type: "BEASISWA", queueNumber: 3, pickupDate: "2026-12-22", pickupLocation: "Kantor Kecamatan Tegalrejo" }],
    },
    {
        id: "r5", fullName: "Dewi Lestari", phone: "081234567805", village: "Karangpilang", district: "Karangpilang",
        city: "Surabaya", status: "DITOLAK", createdAt: "2026-11-25T15:11:00+07:00", aids: [],
    },
    {
        id: "r6", fullName: "Rudi Hartono", phone: "081234567806", village: "Medan Baru", district: "Medan Baru",
        city: "Medan", status: "DALAM_PENGECEKAN", createdAt: "2026-12-05T08:50:00+07:00", aids: [],
    },
    {
        id: "r7", fullName: "Ani Suryani", phone: "081234567807", village: "Sumbersari", district: "Lowokwaru",
        city: "Malang", status: "DIPROSES", createdAt: "2026-12-03T11:30:00+07:00", aids: [],
    },
    {
        id: "r8", fullName: "Hendra Wijaya", phone: "081234567808", village: "Ubung Kaja", district: "Denpasar Utara",
        city: "Denpasar", status: "DITERIMA", createdAt: "2026-11-15T07:45:00+07:00",
        aids: [
            { type: "TUNAI", queueNumber: 13, pickupDate: "2026-12-18", pickupLocation: "Kantor Pos Denpasar" },
            { type: "LAINNYA", description: "Bantuan alat usaha kecil", queueNumber: 1, pickupDate: null, pickupLocation: "Dinas Sosial Denpasar" },
        ],
    },
];