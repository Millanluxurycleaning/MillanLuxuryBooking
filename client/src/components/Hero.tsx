import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Leaf, BadgeCheck, Star, Phone } from "lucide-react";
import { useAssets } from "@/hooks/useAssets";
import { QuoteModal } from "@/components/QuoteModal";

const fallbackCrown =
  "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/static/millan-logo%20-%20Edited.png";

const trust = [
  { icon: ShieldCheck, label: "Bonded & insured" },
  { icon: Leaf, label: "Eco-friendly, pet-safe products" },
  { icon: BadgeCheck, label: "100% satisfaction guarantee" },
];

// Thin gold line with a small diamond in the middle (from the brand palette)
function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-5" aria-hidden="true">
      <span className="h-px w-14 md:w-20 bg-gradient-to-r from-transparent to-primary" />
      <span className="w-2 h-2 rotate-45 bg-primary" />
      <span className="h-px w-14 md:w-20 bg-gradient-to-l from-transparent to-primary" />
    </div>
  );
}

export function Hero() {
  const { data: assets = {} } = useAssets();
  const crown = assets?.heroCrown?.url ?? fallbackCrown;
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#102F27] text-[#F2EBDD] pt-28 pb-16 md:pt-36 md:pb-24">
      {/* Soft emerald glow behind the crown */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(700px_circle_at_50%_25%,rgba(24,88,68,0.9),transparent_70%)]"
        aria-hidden="true"
      />

      <div className="relative container mx-auto px-5 md:px-8 text-center max-w-3xl">
        {/* Crown */}
        <img
          src={crown}
          alt="Millan Luxury Cleaning gold crown logo"
          className="w-28 md:w-36 mx-auto mb-4 drop-shadow-lg object-contain"
          fetchPriority="high"
          width={144}
          height={144}
        />

        {/* Business name */}
        <div aria-hidden="true">
          <div className="font-serif font-semibold text-5xl md:text-7xl tracking-[0.12em] leading-none">MILLAN</div>
          <div className="mt-3 text-sm md:text-lg tracking-[0.5em] text-primary font-medium pl-[0.5em]">
            LUXURY CLEANING
          </div>
        </div>

        <GoldDivider />

        <h1 className="font-serif text-2xl md:text-4xl font-medium leading-snug mb-4">
          Luxury house cleaning in Phoenix, Scottsdale &amp; the Valley
        </h1>
        <p className="text-base md:text-lg text-[#F2EBDD]/75 max-w-xl mx-auto mb-8 leading-relaxed">
          Deep cleaning, recurring maid service, and move-in/move-out cleaning. Pick a package, choose a time,
          and come home to a spotless house.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-5">
          <Button asChild size="lg" className="px-10 text-base font-semibold" data-testid="button-book-hero">
            <a href="/book">Book Now</a>
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => setQuoteOpen(true)}
            className="px-10 text-base font-semibold border-2 !border-primary text-[#F2EBDD] !bg-transparent hover:bg-primary/15 hover:text-[#F2EBDD]"
            data-testid="button-quote-hero"
          >
            Get a Free Quote
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-sm text-[#F2EBDD]/80">
          <span className="inline-flex items-center gap-1.5">
            <span className="flex text-primary">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </span>
            5-star rated
          </span>
          <a href="tel:+16234321660" className="inline-flex items-center gap-1.5 hover:text-[#F2EBDD]">
            <Phone className="w-4 h-4" /> (623) 432-1660
          </a>
        </div>

        <ul className="mt-8 pt-6 border-t border-[#F2EBDD]/15 flex flex-col sm:flex-row flex-wrap gap-x-7 gap-y-3 justify-center text-sm text-[#F2EBDD]/85">
          {trust.map((t) => (
            <li key={t.label} className="inline-flex items-center justify-center gap-2">
              <t.icon className="w-4 h-4 text-primary shrink-0" />
              {t.label}
            </li>
          ))}
        </ul>
      </div>
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </section>
  );
}
