import { Navbar } from "@/components/home/navbar";
import { Hero } from "@/components/home/hero";
import { Features } from "@/components/home/features";
import { HowItWorks } from "@/components/home/how-it-works";
import { Register } from "@/components/home/register";
import { Faq } from "@/components/home/faq";
import { FinalCta, Footer } from "@/components/home/footer";

export default function HomePage() {
    return (
        <>
            <Navbar />
            <main id="top">
                <Hero />
                <Features />
                <HowItWorks />
                <Register />
                <Faq />
                <FinalCta />
            </main>
            <Footer />
        </>
    );
}