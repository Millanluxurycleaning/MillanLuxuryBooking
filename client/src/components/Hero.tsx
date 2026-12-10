import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Leaf, BadgeCheck, Star, Phone } from "lucide-react";
import { useAssets } from "@/hooks/useAssets";
import { QuoteModal } from "@/components/QuoteModal";

// A real, bright home photo from the gallery (admins can override it with the "homeHeroPhoto" site asset)
const fallbackPhoto =
  "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/images/7EA82D2F-E177-413E-8D5D-CE33DCBAC003_1_102_o.jpeg";

const trust = [
  { icon: ShieldCheck, label: "Bonded & insured" },
  { icon: Leaf, label: "Eco-friendly, pet-safe products" },
  { icon: BadgeCheck, label: "100% satisfaction guarantee" },
];

export function Hero() {
  const { data: assets = {} } = useAssets();
  const photo = assets?.homeHeroPhoto?.url ?? fallbackPhoto;
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <section className="bg-background pt-28 pb-14 md:pt-36 md:pb-20">
      <div className="container mx-auto px-5 md:px-8 grid gap-10 lg:grid-cols-2 lg:gap-14 items-center">
        {/* Text */}
        <div className="text-center lg:text-left">
          <p className="text-xs md:text-sm uppercase tracking-[0.2em] text-primary font-semibold mb-4">
            Phoenix · Scottsdale · Paradise Valley · West Valley
          </p>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold leading-tight mb-5 text-foreground">
            Luxury house cleaning, done right every time.
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
            Deep cleaning, recurring maid service, and move-in/move-out cleaning across the Phoenix Valley.
            Pick a package, choose a time, and come home to a spotless house.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-4">
            <Button asChild size="lg" className="px-8 text-base font-semibold" data-testid="button-book-hero">
              <a href="/book">Book Now</a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setQuoteOpen(true)}
              className="px-8 text-base font-semibold"
              data-testid="button-quote-hero"
            >
              Get a Free Quote
            </Button>
          </div>
          <a
            href="tel:+16234321660"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <Phone className="w-4 h-4" /> Or call (623) 432-1660
          </a>

          <ul className="mt-8 flex flex-col sm:flex-row flex-wrap gap-x-6 gap-y-3 justify-center lg:justify-start text-sm text-foreground/80">
            {trust.map((t) => (
              <li key={t.label} className="inline-flex items-center justify-center gap-2">
                <t.icon className="w-4 h-4 text-primary shrink-0" />
                {t.label}
              </li>
            ))}
          </ul>
        </div>

        {/* Photo */}
        <div className="relative max-w-xl w-full mx-auto">
          <img
            src={photo}
            alt="A living room after a Millan Luxury Cleaning deep clean"
            className="w-full aspect-[4/3] object-cover rounded-3xl shadow-xl"
            fetchPriority="high"
            width={800}
            height={600}
          />
          <div className="absolute -bottom-5 left-5 right-5 sm:left-auto sm:right-6 sm:w-auto bg-card rounded-2xl shadow-lg px-5 py-3 flex items-center gap-3 border border-border">
            <div className="flex text-primary">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span className="text-sm font-medium text-foreground">5-star rated in the Valley</span>
          </div>
        </div>
      </div>
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </section>
  );
}
