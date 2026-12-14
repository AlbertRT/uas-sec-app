"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
    { href: "/admin/dashboard", label: "Dashboard", exact: true },
    { href: "/admin/dashboard/bantuan", label: "Bantuan", exact: false },
    { href: "/admin/logs", label: "Log", exact: false },
    { href: "/admin/settings", label: "Pengaturan", exact: false },
];

export function AdminNav() {
    const pathname = usePathname();
    return (
        <nav aria-label="Navigasi admin" className="-mx-[22px] overflow-x-auto px-[22px] pb-3">
            <ul className="flex w-max gap-1">
                {items.map((i) => {
                    const active = i.exact ? pathname === i.href : pathname.startsWith(i.href);
                    return (
                        <li key={i.href}>
                            <Link
                                href={i.href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "block rounded-full px-4 py-1.5 text-sm font-medium",
                                    active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                                )}
                            >
                                {i.label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}