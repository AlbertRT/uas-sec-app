import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/labels";

type StepState = "done" | "current" | "todo" | "success" | "rejected";
type Step = { title: string; desc: string; state: StepState };

function buildSteps(status: Status): Step[] {
    const base = [
        { title: "Pendaftaran terkirim", desc: "Data Anda sudah kami terima." },
        { title: "Dalam pengecekan", desc: "Petugas memeriksa kelengkapan dan kecocokan data Anda." },
        { title: "Diproses", desc: "Data Anda sedang diproses oleh petugas." },
    ];
    const current = status === "DALAM_PENGECEKAN" ? 1 : status === "DIPROSES" ? 2 : 3;

    const steps: Step[] = base.map((s, i) => ({
        ...s,
        state: i < current ? "done" : i === current ? "current" : "todo",
    }));

    steps.push(
        status === "DITOLAK"
            ? { title: "Ditolak", desc: "Pendaftaran Anda belum dapat diterima.", state: "rejected" }
            : status === "DITERIMA"
                ? { title: "Diterima", desc: "Pendaftaran Anda disetujui. Lihat bantuan Anda di bawah.", state: "success" }
                : { title: "Hasil", desc: "Hasil akan diumumkan di halaman ini.", state: "todo" },
    );
    return steps;
}

const circle: Record<StepState, string> = {
    done: "bg-primary text-primary-foreground",
    current: "border-2 border-primary bg-background",
    todo: "bg-muted",
    success: "bg-success text-white",
    rejected: "bg-destructive text-white",
};

export function StatusTimeline({ status }: { status: Status }) {
    const steps = buildSteps(status);
    return (
        <ol aria-label="Perkembangan pendaftaran">
            {steps.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 pb-8 last:pb-0" aria-current={s.state === "current" ? "step" : undefined}>
                    {i < steps.length - 1 && (
                        <span
                            aria-hidden="true"
                            className={cn("absolute bottom-0 left-[15px] top-8 w-0.5", s.state === "done" ? "bg-primary" : "bg-border")}
                        />
                    )}
                    <span className={cn("relative z-10 grid size-8 flex-none place-items-center rounded-full", circle[s.state])}>
            {(s.state === "done" || s.state === "success") && <Check className="size-4" strokeWidth={3} />}
                        {s.state === "rejected" && <X className="size-4" strokeWidth={3} />}
                        {s.state === "current" && <span className="size-2.5 rounded-full bg-primary" />}
          </span>
                    <div className="pt-1">
                        <p className={cn("font-semibold leading-tight", s.state === "todo" && "text-muted-foreground")}>{s.title}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">{s.desc}</p>
                    </div>
                </li>
            ))}
        </ol>
    );
}