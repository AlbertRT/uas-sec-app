import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { isVulnerable } from "@/lib/security-mode";
import { audit } from "@/lib/audit";
import { toClientError } from "@/lib/errors";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
    const vulnerable = await isVulnerable();
    // A02 (vulnerable): CORS terbuka untuk semua origin.
    const headers = vulnerable ? { "Access-Control-Allow-Origin": "*" } : undefined;

    try {
        const { id } = await ctx.params;
        const recipient = await prisma.recipient.findUnique({ where: { id }, include: { aids: true } });

        // A01 (vulnerable): tidak ada pengecekan siapa yang meminta (IDOR), id apa pun bisa dibaca.
        if (!vulnerable) {
            const user = await getCurrentUser();
            const allowed = !!user && (user.role === "ADMIN" || user.recipient?.id === id);
            if (!allowed) {
                await audit("ACCESS_DENIED", { level: "WARN", actor: user?.userId ?? "anonymous", detail: `GET /api/recipients/${id}` });
                return NextResponse.json({ error: "Tidak diizinkan" }, { status: user ? 403 : 401 });
            }
        }
        if (!recipient) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404, headers });

        // vulnerable: record utuh termasuk kolom internal. secure: hanya field yang memang dibutuhkan.
        const body = vulnerable
            ? recipient
            : {
                fullName: recipient.fullName,
                status: recipient.status,
                address: { village: recipient.village, district: recipient.district, city: recipient.city },
                aids: recipient.aids.map((a) => ({
                    type: a.type,
                    queueNumber: a.queueNumber,
                    pickupDate: a.pickupDate,
                    pickupLocation: a.pickupLocation,
                })),
            };
        return NextResponse.json(body, { headers });
    } catch (e) {
        // A10: vulnerable mengirim pesan error + stack trace; secure hanya kode referensi.
        const { error, stack } = await toClientError(e, "GET /api/recipients");
        return NextResponse.json({ error, stack }, { status: 500, headers });
    }
}