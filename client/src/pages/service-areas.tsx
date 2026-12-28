import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, ArrowRight } from "lucide-react";
import { seoPages, BASE_URL } from "@shared/seoPages";
import { cityPages, cityPagePath } from "@shared/cityPages";
import { servicePages } from "@shared/servicePages";
import { serviceIcons } from "@/pages/service-landing";

export default function ServiceAreasPage() {
  const seo = seoPages.serviceAreas;
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${BASE_URL}/#business`,
    name: "Millan Luxury Cleaning",
    url: BASE_URL,
    telephone: "+1-623-432-1660",
    areaServed: cityPages.map((c) => ({ "@type": "City", name: `${c.city}, AZ` })),
  };

  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={seo.title} description={seo.description} path={seo.path} schema={schema} />
      <Navigation />
      <main>
        <header className="forest-luxe text-[#F2EBDD] text-center pt-28 pb-12 md:pt-36 md:pb-16 px-5">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-3">Where we clean</p>
          <h1 className="font-serif text-3xl md:text-5xl font-semibold mb-3">House Cleaning Service Areas</h1>
          <p className="text-[#F2EBDD]/80 max-w-xl mx-auto md:text-lg">
            Luxury house cleaning in 19 cities across Phoenix and the Valley. Choose your city to see local services
            and neighborhoods.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="px-10 font-semibold" data-testid="button-book-hero">
              <a href="/book">Book Now</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="px-8 font-semibold border-2 !border-primary !bg-transparent text-[#F2EBDD] hover:text-[#F2EBDD]"
            >
              <a href="tel:6234321660">
                <Phone className="w-4 h-4" aria-hidden="true" /> (623) 432-1660
              </a>
            </Button>
          </div>
        </header>

        <div className="container mx-auto max-w-5xl px-5 md:px-8 py-12 md:py-16 space-y-14">
          <section>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-6 text-center">Cities we serve</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {cityPages.map((c) => (
                <li key={c.slug}>
                  <a
                    href={cityPagePath(c.slug)}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary transition-colors"
                  >
                    <span className="flex items-center gap-2 font-serif text-lg font-semibold">
                      <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      {c.city}
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {c.neighborhoods.slice(0, 3).join(" · ")}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#7a5f12]">
                      House cleaning in {c.city}
                      <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-center text-sm text-muted-foreground mt-6">
              Don't see your city? Call or text{" "}
              <a href="tel:6234321660" className="text-[#7a5f12] font-semibold">
                (623) 432-1660
              </a>{" "}
              and we'll let you know.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-6 text-center">Services in every city</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {servicePages.map((s) => {
                const Icon = serviceIcons[s.key];
                return (
                  <a
                    key={s.key}
                    href={s.path}
                    className="rounded-2xl border border-border bg-card p-5 hover:border-primary transition-colors"
                  >
                    <Icon className="w-5 h-5 text-primary mb-2" aria-hidden="true" />
                    <p className="font-serif text-lg font-semibold">{s.h1}</p>
                    <p className="text-sm text-muted-foreground mt-1">{s.tagline}</p>
                  </a>
                );
              })}
            </div>
          </section>
        </div>

        <section className="forest-luxe text-[#F2EBDD] text-center py-14 px-5">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-3">Ready for a spotless home?</h2>
          <p className="text-[#F2EBDD]/75 mb-6">Book online in about a minute, or call (623) 432-1660.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="px-10 font-semibold">
              <a href="/book">Book Now</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="px-8 font-semibold border-2 !border-primary !bg-transparent text-[#F2EBDD] hover:text-[#F2EBDD]"
            >
              <a href="/get-a-quote">Get a Free Quote</a>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
