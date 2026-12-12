import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
    { q: "Siapa yang bisa masuk?", a: "Penerima bantuan yang sudah terdaftar di data resmi. Jika NIK Anda belum ditemukan, hubungi pendamping atau kantor desa setempat." },
    { q: "Apakah aplikasi ini memungut biaya?", a: "Tidak. Seluruh layanan gratis. Petugas tidak berhak meminta pembayaran untuk pengambilan bantuan." },
    { q: "Bagaimana jika kode pengambilan saya hilang?", a: "Buka kembali halaman bantuan Anda untuk menampilkan kode yang sama. Jangan berikan kode kepada orang lain." },
];

export function Faq() {
    return (
        <section id="bantuan" className="mx-auto max-w-[980px] px-[22px] pt-20 md:pt-[120px]">
            <h2 className="mb-14 text-center text-[clamp(32px,5.4vw,56px)] font-bold leading-[1.07] tracking-[-0.025em]">
                Pertanyaan yang sering diajukan.
            </h2>
            <Accordion type="single" collapsible className="mx-auto max-w-[720px]">
                {faqs.map((f) => (
                    <AccordionItem key={f.q} value={f.q}>
                        <AccordionTrigger className="py-[22px] text-[21px] font-semibold leading-tight tracking-[-0.02em] hover:no-underline">
                            {f.q}
                        </AccordionTrigger>
                        <AccordionContent className="pr-10 text-base text-muted-foreground">{f.a}</AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </section>
    );
}