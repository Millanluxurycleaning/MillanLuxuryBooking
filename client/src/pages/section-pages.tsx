import type { ReactNode } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { About } from "@/components/About";
import { Testimonials } from "@/components/Testimonials";
import { Gallery } from "@/components/Gallery";
import { FAQ } from "@/components/FAQ";
import { Contact } from "@/components/Contact";
import { ServiceAreas } from "@/components/ServiceAreas";
import { Button } from "@/components/ui/button";
import { seoPages } from "@shared/seoPages";

// Simple stand-alone pages, so menu links open their own page instead of jumping back to the homepage.
function SectionPage({ seo, children }: { seo: { title: string; description: string; path: string }; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={seo.title} description={seo.description} path={seo.path} />
      <Navigation />
      <main className="pt-16 md:pt-20">{children}</main>
      <section className="forest-luxe text-[#F2EBDD] text-center py-14 px-5">
        <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-3">Ready for a spotless home?</h2>
        <p className="text-[#F2EBDD]/75 mb-6">Book online in about a minute, or call (623) 432-1660.</p>
        <Button asChild size="lg" className="px-10 font-semibold">
          <a href="/book">Book Now</a>
        </Button>
      </section>
      <Footer />
    </div>
  );
}

export function AboutPage() {
  return (
    <SectionPage seo={seoPages.about}>
      <About />
      <ServiceAreas />
    </SectionPage>
  );
}

export function ReviewsPage() {
  return (
    <SectionPage seo={seoPages.reviews}>
      <Testimonials />
    </SectionPage>
  );
}

export function GalleryPage() {
  return (
    <SectionPage seo={seoPages.gallery}>
      <Gallery />
    </SectionPage>
  );
}

export function FaqPage() {
  return (
    <SectionPage seo={seoPages.faq}>
      <FAQ />
    </SectionPage>
  );
}

export function ContactPage() {
  return (
    <SectionPage seo={seoPages.contact}>
      <Contact />
    </SectionPage>
  );
}
