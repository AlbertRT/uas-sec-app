import { prisma } from "./prisma";

export type SecurityMode = "secure" | "vulnerable";
const KEY = "security_mode";

/** Dibaca di server setiap kali dibutuhkan. Default selalu "secure". */
export async function getSecurityMode(): Promise<SecurityMode> {
    // Mode vulnerable hanya bisa hidup kalau env ini dinyalakan sengaja.
    if (process.env.ALLOW_VULNERABLE_MODE !== "true") return "secure";
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    return row?.value === "vulnerable" ? "vulnerable" : "secure";
}

/** Panggil HANYA dari server action admin, setelah sesi admin diverifikasi. */
export async function setSecurityMode(mode: SecurityMode) {
    await prisma.setting.upsert({
        where: { key: KEY },
        update: { value: mode },
        create: { key: KEY, value: mode },
    });
}