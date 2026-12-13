import { Badge } from "@/components/ui/badge";
import { aidLabel, statusLabel, type AidKind, type Status } from "@/lib/labels";
import { cn } from "@/lib/utils";

const cls: Record<Status, string> = {
    DALAM_PENGECEKAN: "bg-muted text-foreground",
    DIPROSES: "bg-primary/10 text-primary",
    DITERIMA: "bg-success-soft text-success",
    DITOLAK: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
    return (
        <Badge className={cn("rounded-full border-0 px-3 py-1 text-xs font-semibold", cls[status], className)}>
            {statusLabel[status]}
        </Badge>
    );
}

export function AidBadges({ aids }: { aids: { type: AidKind }[] }) {
    if (aids.length === 0) return <span className="text-muted-foreground">—</span>;
    return (
        <div className="flex flex-wrap gap-1.5">
            {aids.map((a) => (
                <Badge key={a.type} variant="outline" className="rounded-full font-normal">
                    {aidLabel[a.type]}
                </Badge>
            ))}
        </div>
    );
}