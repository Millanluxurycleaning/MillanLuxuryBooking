import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { CitiesMarquee } from "@/components/CitiesMarquee";
import { About } from "@/components/About";
import { HomePackages, HowItWorks } from "@/components/HomePackages";
import { Gallery } from "@/components/Gallery";
import { ServiceAreas } from "@/components/ServiceAreas";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { seoPages } from "@shared/seoPages";

export default function Home() {
  return (
    <div className="dark luxe min-h-screen bg-background text-foreground">
      <PageSEO title={seoPages.home.title} description={seoPages.home.description} path={seoPages.home.path} />
      <Navigation />
      <main>
        <Hero />
        <CitiesMarquee />
        <HowItWorks />
        <HomePackages />
        <Testimonials />
        <Gallery />
        <About />
        <ServiceAreas />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
