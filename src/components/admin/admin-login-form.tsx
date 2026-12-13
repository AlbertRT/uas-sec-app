"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAdmin } from "@/app/admin/actions/actions";

export function AdminLoginForm() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (!username.trim() || !password) {
            setError("Isi username dan password.");
            return;
        }
        setError(null);
        startTransition(async () => {
            const res = await loginAdmin(username, password);
            if (!res.ok) {
                setError(res.error);
                setPassword("");
                return;
            }
            router.push("/admin/dashboard");
        });
    }

    return (
        <form onSubmit={submit} noValidate>
            <h1 className="text-[40px] font-bold leading-[1.1] tracking-[-0.03em]">Masuk Admin.</h1>
            <p className="mt-3 text-muted-foreground">Khusus petugas pengelola bantuan sosial.</p>

            <div className="mt-8 space-y-5">
                <div>
                    <Label htmlFor="username" className="mb-2 block text-sm font-medium">Username</Label>
                    <Input
                        id="username" name="username" autoComplete="username" autoFocus disabled={pending}
                        value={username} onChange={(e) => { setUsername(e.target.value); setError(null); }}
                        className="h-12 rounded-2xl px-4 text-base md:text-base"
                    />
                </div>
                <div>
                    <Label htmlFor="password" className="mb-2 block text-sm font-medium">Password</Label>
                    <Input
                        id="password" name="password" type="password" autoComplete="current-password" disabled={pending}
                        value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }}
                        className="h-12 rounded-2xl px-4 text-base md:text-base"
                    />
                </div>
            </div>

            <p role="alert" className="mt-3 min-h-5 text-sm text-destructive">{error}</p>

            <Button type="submit" size="lg" disabled={pending} className="mt-3 h-12 w-full rounded-full text-[17px] font-normal">
                {pending ? "Memeriksa…" : "Masuk"}
            </Button>
            <Link href="/" className="mt-6 inline-block text-primary hover:underline">Kembali ke beranda ›</Link>
        </form>
    );
}