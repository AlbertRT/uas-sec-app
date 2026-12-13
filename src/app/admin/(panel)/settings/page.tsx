import type { Metadata } from "next";
import { SettingsPanel } from "@/components/admin/settings-panel";

export const metadata: Metadata = { title: "Pengaturan – Admin Bansos Kita" };

export default function SettingsPage() {
    return (
        <>
            <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Pengaturan.</h1>
            <p className="mb-8 mt-2 text-lg text-muted-foreground">Atur mode keamanan dan cara pengiriman OTP.</p>
            <div className="max-w-[720px]">
                <SettingsPanel />
            </div>
        </>
    );
}