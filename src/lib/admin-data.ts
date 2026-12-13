import { prisma } from "./prisma";
import type { RecipientRow } from "./admin-types";
import type { Status } from "./labels";

// "YYYY-MM-DD" menurut Asia/Jakarta (locale en-CA formatnya persis itu)
const dateInput = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d);

/** Jumlah pendaftar per status + total, dihitung langsung oleh database (GROUP BY). */
export async function getStatusCounts(): Promise<Record<Status, number> & { total: number }> {
    const groups = await prisma.recipient.groupBy({ by: ["status"], _count: { _all: true } });
    const counts: Record<Status, number> = { DALAM_PENGECEKAN: 0, DIPROSES: 0, DITERIMA: 0, DITOLAK: 0 };
    for (const g of groups) counts[g.status] += g._count._all;
    return { ...counts, total: Object.values(counts).reduce((a, b) => a + b, 0) };
}

/** Semua pendaftar beserta bantuannya, dalam bentuk yang aman dikirim ke client component. */
export async function getRecipientRows(): Promise<RecipientRow[]> {
    const rows = await prisma.recipient.findMany({
        orderBy: { createdAt: "desc" },
        include: { aids: { orderBy: [{ type: "asc" }, { queueNumber: "asc" }] } },
    });

    return rows.map((r) => ({
        id: r.id,
        fullName: r.fullName,
        phone: r.phone,
        village: r.village,
        district: r.district,
        city: r.city,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        aids: r.aids.map((a) => ({
            type: a.type,
            description: a.description ?? undefined,
            queueNumber: a.queueNumber,
            pickupDate: a.pickupDate ? dateInput(a.pickupDate) : null,
            pickupLocation: a.pickupLocation ?? "",
        })),
    }));
}