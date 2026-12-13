import { Navbar } from "@/components/home/navbar";
import { Hero } from "@/components/home/hero";
import { Features } from "@/components/home/features";
import { HowItWorks } from "@/components/home/how-it-works";
import { Register } from "@/components/home/register";
import { Faq } from "@/components/home/faq";
import { FinalCta, Footer } from "@/components/home/footer";
import { getSessionInfo } from "@/lib/session";

export default async function HomePage() {
    const session = await getSessionInfo();
    const loggedIn = !!session?.hasRegistration;

    return (
        <>
            <Navbar loggedIn={loggedIn} />
            <main id="top">
                <Hero loggedIn={loggedIn} />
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