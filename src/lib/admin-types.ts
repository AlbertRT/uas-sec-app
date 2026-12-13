import type { AidKind, Status } from "./labels";

export type AidEntry = {
    type: AidKind;
    description?: string;
    queueNumber: number;
    pickupDate: string | null; // "YYYY-MM-DD" (zona waktu Asia/Jakarta)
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