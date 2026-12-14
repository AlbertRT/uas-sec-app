import type { Metadata } from "next";
import Link from "next/link";
import { RegisterFlow } from "@/components/auth/register-flow";
import { isVulnerable } from "@/lib/security-mode";

export const metadata: Metadata = { title: "Daftar – Bansos Kita" };

export default async function DaftarPage() {
    // Di mode vulnerable validasi di browser dimatikan, supaya input tidak valid bisa
    // sampai ke server tanpa perlu mengutak-atik DevTools (A05).
    const lenient = await isVulnerable();

    return (
        <div className="flex min-h-dvh flex-col">
            <header className="h-12 border-b border-border/50">
                <div className="mx-auto flex h-full max-w-[980px] items-center justify-between px-[22px]">
                    <Link href="/" className="font-semibold">
                        Bansos Kita
                    </Link>
                    <Link href="/masuk" className="text-xs text-primary hover:underline">
                        Sudah terdaftar? Masuk
                    </Link>
                </div>
            </header>
            <main className="flex flex-1 justify-center px-[22px] pb-24 pt-12 md:pt-16">
                <div className="w-full max-w-[420px]">
                    <RegisterFlow lenientValidation={lenient} />
                </div>
            </main>
        </div>
    );
}