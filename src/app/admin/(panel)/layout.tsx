import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdminPage } from "@/lib/admin-auth";
import { getSecurityMode } from "@/lib/security-mode";
import { cn } from "@/lib/utils";
import { logoutAdmin } from "../actions/actions";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
    await requireAdminPage();
    const mode = await getSecurityMode();

    return (
        <div className="min-h-dvh">
            <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-xl backdrop-saturate-150">
                <div className="mx-auto max-w-[1100px] px-[22px]">
                    <div className="flex h-12 items-center gap-3">
                        <Link href="/admin/dashboard" className="font-semibold">
                            Bansos Kita <span className="font-normal text-muted-foreground">Admin</span>
                        </Link>
                        <Badge
                            className={cn(
                                "rounded-full border-0 px-2.5 py-0.5 text-xs font-semibold",
                                mode === "secure" ? "bg-success-soft text-success" : "bg-destructive/10 text-destructive",
                            )}
                        >
                            Mode {mode}
                        </Badge>
                        <form action={logoutAdmin} className="ml-auto">
                            <Button type="submit" variant="link" size="sm" className="h-auto p-0 text-xs">
                                Keluar
                            </Button>
                        </form>
                    </div>
                    <AdminNav />
                </div>
            </header>
            <main className="mx-auto max-w-[1100px] px-[22px] pb-24 pt-10">{children}</main>
        </div>
    );
}