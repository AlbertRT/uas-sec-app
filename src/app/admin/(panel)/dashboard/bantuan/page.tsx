import type { Metadata } from "next";
import { BantuanManager } from "@/components/admin/bantuan-manager";
import { requireAdminPage } from "@/lib/admin-auth";
import { getRecipientRows } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Bantuan – Admin Bansos Kita" };

export default async function BantuanPage() {
    await requireAdminPage();
    const data = await getRecipientRows();

    return (
        <>
            <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Bantuan.</h1>
            <p className="mb-8 mt-2 text-lg text-muted-foreground">
                Atur status pendaftar dan bantuan yang boleh mereka ambil.
            </p>
            <BantuanManager initial={data} />
        </>
    );
}