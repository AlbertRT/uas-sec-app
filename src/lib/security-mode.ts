import { prisma } from "./prisma";

export type SecurityMode = "secure" | "vulnerable";
export type OtpDelivery = "screen" | "sms";

const MODE_KEY = "security_mode";
const OTP_KEY = "otp_delivery";

/** Mode vulnerable hanya bisa hidup kalau env ini dinyalakan sengaja. */
export const vulnerableModeAllowed = () => process.env.ALLOW_VULNERABLE_MODE === "true";

/** Dibaca di server setiap kali dibutuhkan. Default selalu "secure". */
export async function getSecurityMode(): Promise<SecurityMode> {
    if (!vulnerableModeAllowed()) return "secure";
    const row = await prisma.setting.findUnique({ where: { key: MODE_KEY } });
    return row?.value === "vulnerable" ? "vulnerable" : "secure";
}

export const isVulnerable = async () => (await getSecurityMode()) === "vulnerable";

/** Panggil HANYA dari server action admin, setelah sesi admin diverifikasi. */
export async function setSecurityMode(mode: SecurityMode) {
    await prisma.setting.upsert({ where: { key: MODE_KEY }, update: { value: mode }, create: { key: MODE_KEY, value: mode } });
}

export async function getOtpDelivery(): Promise<OtpDelivery> {
    const row = await prisma.setting.findUnique({ where: { key: OTP_KEY } });
    return row?.value === "sms" ? "sms" : "screen";
}

export async function setOtpDelivery(delivery: OtpDelivery) {
    await prisma.setting.upsert({ where: { key: OTP_KEY }, update: { value: delivery }, create: { key: OTP_KEY, value: delivery } });
}