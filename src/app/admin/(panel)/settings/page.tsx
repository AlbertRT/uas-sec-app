import type { Metadata } from "next";
import { SettingsPanel } from "@/components/admin/settings-panel";
import { VulnCatalog } from "@/components/admin/vuln-catalog";
import { requireAdminPage } from "@/lib/admin-auth";
import { getOtpDelivery, getSecurityMode, vulnerableModeAllowed } from "@/lib/security-mode";

export const metadata: Metadata = { title: "Pengaturan – Admin Bansos Kita" };

export default async function SettingsPage() {
    // strict: halaman ini selalu butuh admin, di kedua mode.
    await requireAdminPage({ strict: true });
    const [mode, otp] = await Promise.all([getSecurityMode(), getOtpDelivery()]);

    return (
        <>
            <h1 className="text-[clamp(34px,6vw,48px)] font-bold leading-[1.08] tracking-[-0.03em]">Pengaturan.</h1>
            <p className="mb-8 mt-2 text-lg text-muted-foreground">Atur mode keamanan dan cara pengiriman OTP.</p>
            <div className="max-w-[720px]">
                <SettingsPanel initialMode={mode} initialOtp={otp} allowVulnerable={vulnerableModeAllowed()} />
                <VulnCatalog />
            </div>
        </>
    );
}