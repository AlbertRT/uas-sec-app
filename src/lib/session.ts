import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { isVulnerable } from "./security-mode";

const COOKIE = "session";
const TTL_SECONDS = 60 * 60 * 8; // 8 jam

function secret(): string {
    const s = process.env.SESSION_SECRET;
    if (!s || s.length < 32) throw new Error("SESSION_SECRET belum di-set (minimal 32 karakter).");
    return s;
}
const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export async function createSession(userId: string) {
    if (await isVulnerable()) {
        // A07 + A02 (vulnerable): cookie = user id polos, tanpa tanda tangan, tanpa HttpOnly/SameSite/kedaluwarsa.
        (await cookies()).set(COOKIE, userId, { path: "/" });
        return;
    }

    // secure: {uid, exp} ditandatangani HMAC, tidak bisa diubah tanpa SESSION_SECRET.
    const payload = Buffer.from(
        JSON.stringify({ uid: userId, exp: Math.floor(Date.now() / 1000) + TTL_SECONDS }),
    ).toString("base64url");

    (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: TTL_SECONDS,
    });
}

export async function destroySession() {
    (await cookies()).delete(COOKIE);
}

async function readSessionUserId(): Promise<string | null> {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return null;

    // A07 (vulnerable): cookie tanpa tanda tangan diterima begitu saja sebagai user id.
    if (!raw.includes(".") && (await isVulnerable())) return raw;

    const [payload, sig] = raw.split(".");
    if (!payload || !sig) return null;

    const a = Buffer.from(sig);
    const b = Buffer.from(sign(payload));
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    try {
        const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
        if (typeof uid !== "string" || typeof exp !== "number" || exp < Date.now() / 1000) return null;
        return uid;
    } catch {
        return null;
    }
}

/** User yang sedang login (beserta data pendaftaran dan bantuannya), atau null. */
export async function getCurrentUser() {
    const uid = await readSessionUserId();
    if (!uid) return null;
    return prisma.user.findUnique({
        where: { id: uid },
        include: { recipient: { include: { aids: { orderBy: { queueNumber: "asc" } } } } },
    });
}

/** Info ringan untuk navbar/home: apakah ada sesi valid dan apakah user punya data pendaftaran. */
export async function getSessionInfo() {
    const uid = await readSessionUserId();
    if (!uid) return null;
    const user = await prisma.user.findUnique({
        where: { id: uid },
        select: { role: true, recipient: { select: { id: true } } },
    });
    return user ? { role: user.role, hasRegistration: !!user.recipient } : null;
}

/** Admin yang sedang login, atau null. Role dicek ke database, bukan dari cookie. */
export async function getCurrentAdmin() {
    const uid = await readSessionUserId();
    if (!uid) return null;
    const user = await prisma.user.findUnique({ where: { id: uid }, select: { id: true, userId: true, role: true } });
    return user?.role === "ADMIN" ? user : null;
}