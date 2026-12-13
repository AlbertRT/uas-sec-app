import type { Metadata } from "next";
import Link from "next/link";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = { title: "Masuk Admin – Bansos Kita" };

export default function AdminLoginPage() {
    return (
        <div className="flex min-h-dvh flex-col">
            <header className="h-12 border-b border-border/50">
                <div className="mx-auto flex h-full max-w-[980px] items-center px-[22px]">
                    <Link href="/" className="font-semibold">
                        Bansos Kita <span className="font-normal text-muted-foreground">Admin</span>
                    </Link>
                </div>
            </header>
            <main className="flex flex-1 items-start justify-center px-[22px] pb-24 pt-16 md:items-center md:pt-0">
                <div className="w-full max-w-[380px]">
                    <AdminLoginForm />
                </div>
            </main>
        </div>
    );
}