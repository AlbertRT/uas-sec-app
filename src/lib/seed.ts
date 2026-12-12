import { PrismaClient, Role } from "@prisma/client";
import { hashPassword } from "./crypto";

const prisma = new PrismaClient();

async function main() {
    await prisma.user.upsert({
        where: { userId: "admin" },
        update: {}, // jangan menimpa kalau admin sudah ada
        create: { userId: "admin", password: await hashPassword("admin123"), role: Role.ADMIN },
    });

    await prisma.setting.upsert({
        where: { key: "security_mode" },
        update: {},
        create: { key: "security_mode", value: "secure" },
    });
}

main()
    .then(() => console.log("Seed selesai."))
    .finally(() => prisma.$disconnect());