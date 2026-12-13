import "dotenv/config";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/crypto";

async function main() {
    const adminHash = await hashPassword("admin123");

    await prisma.user.upsert({
        where: { userId: "admin" },
        // Menimpa password admin tiap seed dijalankan, supaya hash lama (scrypt) diganti bcrypt.
        update: { password: adminHash },
        create: { userId: "admin", password: adminHash, role: "ADMIN" },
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