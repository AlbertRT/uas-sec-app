import type { Metadata } from "next";
import { BantuanManager } from "@/components/admin/bantuan-manager";
import { mockRecipients } from "@/lib/admin-mock";

export const metadata: Metadata = { title: "Bantuan – Admin Bansos Kita" };

export default function BantuanPage() {
    // TODO: ganti mockRecipients dengan query Prisma
    return (
        <>
            <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Bantuan.</h1>
            <p className="mb-8 mt-2 text-lg text-muted-foreground">
                Atur status pendaftar dan bantuan yang boleh mereka ambil.
            </p>
            <BantuanManager initial={mockRecipients} />
        </>
    );
}