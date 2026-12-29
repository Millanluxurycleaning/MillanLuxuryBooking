import { useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Check, Phone, MapPin, ArrowRight, Sparkles, Truck, Home, KeyRound } from "lucide-react";
import { BASE_URL } from "@shared/seoPages";
import { servicePages, type ServicePage, type ServicePageKey } from "@shared/servicePages";
import { cityPages, cityPagePath } from "@shared/cityPages";
import { packageByKey, signatureFinish } from "@/data/servicePackages";

export const serviceIcons: Record<ServicePageKey, typeof Sparkles> = {
  deep: Sparkles,
  move: Truck,
  recurring: Home,
  airbnb: KeyRound,
};

function ServiceLanding({ page }: { page: ServicePage }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page.path]);

  const pkg = page.packageKey ? packageByKey(page.packageKey) : null;
  const others = servicePages.filter((s) => s.key !== page.key);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: page.h1,
        serviceType: page.navLabel,
        description: page.seoDescription,
        url: `${BASE_URL}${page.path}`,
        provider: {
          "@type": "LocalBusiness",
          "@id": `${BASE_URL}/#business`,
          name: "Millan Luxury Cleaning",
          telephone: "+1-623-432-1660",
          url: BASE_URL,
        },
        areaServed: cityPages.map((c) => ({ "@type": "City", name: `${c.city}, AZ` })),
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={page.seoTitle} description={page.seoDescription} path={page.path} schema={schema} />
      <Navigation />
      <main>
        {/* Header */}
        <header className="forest-luxe text-[#F2EBDD] text-center pt-28 pb-12 md:pt-36 md:pb-16 px-5">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-3">{page.eyebrow}</p>
          <h1 className="font-serif text-3xl md:text-5xl font-semibold mb-3">{page.h1}</h1>
          <p className="text-[#F2EBDD]/80 max-w-xl mx-auto md:text-lg">{page.tagline}</p>
          <p className="mt-3 text-sm text-primary font-medium">{page.pricing}</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="px-10 font-semibold" data-testid="button-book-hero">
              <a href={page.bookHref}>Book Now</a>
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

        {/* Highlights */}
        <section className="border-b border-border bg-card">
          <ul className="container mx-auto max-w-5xl px-5 py-5 grid grid-cols-2 md:grid-cols-4 gap-3">
            {page.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="container mx-auto max-w-4xl px-5 md:px-8 py-12 md:py-16 space-y-12 md:space-y-14">
          {/* Intro */}
          <section className="space-y-4 text-base md:text-lg leading-relaxed text-foreground/85">
            {page.intro.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </section>

          {/* Options */}
          {page.options && (
            <section>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-5">Choose your schedule</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {page.options.map((o) => (
                  <div key={o.name} className="rounded-2xl border border-border bg-card p-5">
                    <h3 className="font-serif text-xl font-semibold mb-1.5">{o.name}</h3>
                    <p className="text-sm text-muted-foreground">{o.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* What's included */}
          {pkg && (
            <section className="rounded-3xl border border-border bg-card p-6 md:p-9">
              <p className="text-xs uppercase tracking-[0.2em] text-[#7a5f12] font-semibold mb-2">{pkg.name}</p>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-2">What's included</h2>
              {pkg.includedIntro && <p className="text-muted-foreground mb-4">{pkg.includedIntro}</p>}
              <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 mt-4">
                {pkg.included.map((i) => (
                  <li key={i} className="flex items-start gap-2 text-sm md:text-base">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-1" aria-hidden="true" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted-foreground italic">{signatureFinish}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild className="font-semibold px-8">
                  <a href={page.bookHref}>Book Now</a>
                </Button>
                <Button asChild variant="outline">
                  <a href="/service-checklist#compare">Compare all packages</a>
                </Button>
              </div>
            </section>
          )}

          {/* Details */}
          {page.sections.map((s) => (
            <section key={s.heading} className="space-y-3">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold">{s.heading}</h2>
              {s.body.map((b) => (
                <p key={b.slice(0, 30)} className="text-foreground/85 leading-relaxed">
                  {b}
                </p>
              ))}
            </section>
          ))}

          {/* FAQ */}
          <section>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-5">{page.navLabel} FAQ</h2>
            <Accordion type="single" collapsible className="space-y-3">
              {page.faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q} className="rounded-2xl border border-border bg-card px-5">
                  <AccordionTrigger className="font-sans font-semibold text-left hover:no-underline">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-foreground/80 text-base">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          {/* Cities */}
          <section>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-2">
              {page.cityLinkLabel} across the Valley
            </h2>
            <p className="text-muted-foreground mb-5">
              We serve 19 cities in the Phoenix area. Find your city:
            </p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-2.5">
              {cityPages.map((c) => (
                <li key={c.slug}>
                  <a
                    href={cityPagePath(c.slug)}
                    className="inline-flex items-center gap-1.5 text-sm text-[#7a5f12] hover:underline underline-offset-4"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {c.city}
                  </a>
                </li>
              ))}
            </ul>
            <a href="/service-areas" className="inline-flex items-center gap-1 mt-5 text-sm font-semibold hover:text-[#7a5f12]">
              All service areas <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </section>

          {/* Other services */}
          <section>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold mb-5">Other cleaning services</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {others.map((o) => {
                const Icon = serviceIcons[o.key];
                return (
                  <a
                    key={o.key}
                    href={o.path}
                    className="group rounded-2xl border border-border bg-card p-5 hover:border-primary transition-colors"
                  >
                    <Icon className="w-5 h-5 text-primary mb-2" aria-hidden="true" />
                    <p className="font-serif text-lg font-semibold">{o.h1}</p>
                    <p className="text-sm text-muted-foreground mt-1">{o.tagline}</p>
                  </a>
                );
              })}
            </div>
          </section>
        </div>

        {/* Closing CTA */}
        <section className="forest-luxe text-[#F2EBDD] text-center py-14 px-5">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-3">Ready for a spotless home?</h2>
          <p className="text-[#F2EBDD]/75 mb-6">Book online in about a minute, or call (623) 432-1660.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="px-10 font-semibold">
              <a href={page.bookHref}>Book Now</a>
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

const byKey = (key: ServicePageKey) => servicePages.find((s) => s.key === key)!;

export function DeepCleaningPage() {
  return <ServiceLanding page={byKey("deep")} />;
}
export function MoveCleaningPage() {
  return <ServiceLanding page={byKey("move")} />;
}
export function RecurringCleaningPage() {
  return <ServiceLanding page={byKey("recurring")} />;
}
export function AirbnbCleaningPage() {
  return <ServiceLanding page={byKey("airbnb")} />;
}
