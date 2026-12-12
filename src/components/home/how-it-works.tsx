const steps = [
    { title: "Masuk dengan NIK", desc: "Masukkan NIK dan nomor ponsel yang terdaftar. Kami kirim kode verifikasi lewat SMS." },
    { title: "Cek bantuan Anda", desc: "Lihat program yang Anda terima, nominalnya, dan kapan bisa diambil." },
    { title: "Ambil bantuan", desc: "Datang ke lokasi, tunjukkan kode pengambilan dan KTP, lalu terima bantuan Anda." },
];

export function HowItWorks() {
    return (
        <section id="cara" className="mx-auto max-w-[980px] px-[22px] pt-20 md:pt-[120px]">
            <h2 className="mb-14 text-center text-[clamp(32px,5.4vw,56px)] font-bold leading-[1.07] tracking-[-0.025em]">
                Mulai dalam tiga langkah.
            </h2>
            <div className="grid gap-8 md:grid-cols-3 md:gap-10">
                {steps.map((s, i) => (
                    <div key={s.title}>
                        <b className="block text-[80px] font-bold leading-none tracking-[-0.04em] text-border">{i + 1}</b>
                        <h3 className="mb-2 mt-3.5 text-2xl font-bold leading-[1.15] tracking-[-0.02em]">{s.title}</h3>
                        <p className="text-muted-foreground">{s.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}