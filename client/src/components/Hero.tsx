import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Leaf, BadgeCheck, Star, Phone } from "lucide-react";
import { QuoteModal } from "@/components/QuoteModal";

// Real "after" photos from the gallery, shown as a tiled grid
const B = "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/";
const tiles = [
  { src: `${B}images/7EA82D2F-E177-413E-8D5D-CE33DCBAC003_1_102_o.jpeg`, label: "Bathroom" },
  { src: `${B}after/1777444804584.JPG`, label: "Kitchen" },
  { src: `${B}after/1777443821440.JPG`, label: "Living room" },
  { src: `${B}after/1777443436628.JPG`, label: "Bedroom" },
];

const trust = [
  { icon: ShieldCheck, label: "Bonded & insured" },
  { icon: Leaf, label: "Eco-friendly, pet-safe products" },
  { icon: BadgeCheck, label: "100% satisfaction guarantee" },
];

export function Hero() {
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
              className="px-8 text-base font-semibold border-2 border-primary text-foreground bg-transparent hover:bg-primary/15"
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

        {/* Photo grid */}
        <div className="relative max-w-xl w-full mx-auto">
          <div className="grid grid-cols-2 gap-1.5 rounded-3xl overflow-hidden shadow-xl bg-[#102F27]">
            {tiles.map((t, i) => (
              <div key={t.label} className="relative aspect-square overflow-hidden">
                <img
                  src={t.src}
                  alt={`${t.label} after a Millan Luxury Cleaning clean`}
                  className="w-full h-full object-cover"
                  fetchPriority={i === 0 ? "high" : "auto"}
                  loading={i < 2 ? "eager" : "lazy"}
                  width={400}
                  height={400}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-0 right-0 text-center text-[10px] md:text-xs font-medium tracking-[0.4em] uppercase text-white/90 whitespace-nowrap">
                  {t.label}
                </span>
              </div>
            ))}
          </div>
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card rounded-full shadow-md px-4 py-1.5 flex items-center gap-2 border border-border whitespace-nowrap">
            <div className="flex text-primary">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="text-xs font-medium text-foreground">5-star rated</span>
          </div>
        </div>
      </div>
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </section>
  );
}
