import Link from "next/link";
import { Button } from "@/components/ui/button";

const links = [
    { href: "#fitur", label: "Fitur" },
    { href: "#cara", label: "Cara kerja" },
    { href: "#daftar", label: "Daftar" },
    { href: "#bantuan", label: "Bantuan" },
];

export function Navbar({ loggedIn = false }: { loggedIn?: boolean }) {
    // Yang sudah punya pendaftaran tidak perlu link "Daftar".
    const visible = links.filter((l) => !(loggedIn && l.href === "#daftar"));

    return (
        <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl backdrop-saturate-150">
            <div className="mx-auto flex h-12 max-w-[980px] items-center gap-8 px-[22px]">
                <Link href="#top" className="font-semibold">
                    Bansos Kita
                </Link>
                <ul className="ml-auto hidden gap-7 text-xs text-muted-foreground md:flex">
                    {visible.map((l) => (
                        <li key={l.href}>
                            <Link href={l.href} className="hover:text-foreground">
                                {l.label}
                            </Link>
                        </li>
                    ))}
                </ul>
                <Button asChild variant="link" size="sm" className="ml-auto h-auto p-0 text-xs md:ml-0">
                    {loggedIn ? <Link href="/pendaftar">Status pendaftaran</Link> : <Link href="/masuk">Masuk</Link>}
                </Button>
            </div>
        </header>
    );
}