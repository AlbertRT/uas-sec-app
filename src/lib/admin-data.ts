import { prisma } from "./prisma";
import { isVulnerable } from "./security-mode";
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

const withAids = { aids: { orderBy: [{ type: "asc" as const }, { queueNumber: "asc" as const }] } };

type Full = Awaited<ReturnType<typeof findAll>>[number];
const findAll = () => prisma.recipient.findMany({ orderBy: { createdAt: "desc" }, include: withAids });

function toRow(r: Full): RecipientRow {
    return {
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
    };
}

/** Pencarian aman: query terparameter lewat Prisma. */
async function searchSafe(term: string): Promise<RecipientRow[]> {
    const rows = await prisma.recipient.findMany({
        where: {
            OR: [
                { fullName: { contains: term, mode: "insensitive" } },
                { village: { contains: term, mode: "insensitive" } },
                { district: { contains: term, mode: "insensitive" } },
                { city: { contains: term, mode: "insensitive" } },
            ],
        },
        orderBy: { createdAt: "desc" },
        include: withAids,
    });
    return rows.map(toRow);
}

type RawRow = Record<"id" | "fullName" | "phone" | "village" | "district" | "city" | "status", unknown> & { createdAt: unknown };

/**
 * A05 (vulnerable): input pengguna disambung langsung ke string SQL (SQL injection).
 * Jangan jalankan di database yang berisi data penting.
 */
async function searchUnsafe(term: string): Promise<RecipientRow[]> {
    const rows = await prisma.$queryRawUnsafe<RawRow[]>(
        `SELECT id, "fullName", phone, village, district, city, status::text AS status, "createdAt"
       FROM recipients
      WHERE "fullName" ILIKE '%${term}%' OR village ILIKE '%${term}%'
      ORDER BY "createdAt" DESC`,
    );
    return rows.map((r) => {
        const d = new Date(r.createdAt as string);
        return {
            id: String(r.id),
            fullName: String(r.fullName),
            phone: String(r.phone),
            village: String(r.village),
            district: String(r.district),
            city: String(r.city),
            status: r.status as Status,
            createdAt: (Number.isNaN(d.getTime()) ? new Date(0) : d).toISOString(),
            aids: [],
        };
    });
}

/** Semua pendaftar (atau hasil pencarian `q`), dalam bentuk yang aman dikirim ke client component. */
export async function getRecipientRows(q?: string): Promise<RecipientRow[]> {
    const term = q?.trim();
    if (term) return (await isVulnerable()) ? searchUnsafe(term) : searchSafe(term);
    return (await findAll()).map(toRow);
}