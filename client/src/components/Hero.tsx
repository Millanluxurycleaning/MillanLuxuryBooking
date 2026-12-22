import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Leaf, BadgeCheck, Star, Phone } from "lucide-react";
import { useAssets } from "@/hooks/useAssets";
import { QuoteModal } from "@/components/QuoteModal";
import { optimizedImage, optimizedSrcSet, fallbackToOriginal } from "@/lib/image";

const fallbackCrown =
  "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/static/millan-logo%20-%20Edited.png";

// Bright "after" photo from the gallery (admins can swap it with the "homeHeroPhoto" site asset)
const fallbackHeroPhoto = "/hero-bedroom.jpg";

const trust = [
  { icon: ShieldCheck, label: "Bonded & insured" },
  { icon: Leaf, label: "Eco-friendly, pet-safe products" },
  { icon: BadgeCheck, label: "100% satisfaction guarantee" },
];

// Thin gold line with a small diamond in the middle (from the brand palette)
function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-7 md:my-5" aria-hidden="true">
      <span className="intro-line h-px w-14 md:w-20 bg-gradient-to-r from-transparent to-primary" />
      <span className="intro-diamond w-2 h-2 rotate-45 bg-primary" />
      <span className="intro-line intro-line-left h-px w-14 md:w-20 bg-gradient-to-l from-transparent to-primary" />
    </div>
  );
}

export function Hero() {
  const { data: assets = {} } = useAssets();
  const crownOriginal = assets?.heroCrown?.url ?? fallbackCrown;
  const crown = optimizedImage(crownOriginal, 384, 85);
  const heroPhoto = assets?.homeHeroPhoto?.url ?? fallbackHeroPhoto;
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#102F27] text-[#F2EBDD] pt-28 pb-20 md:pt-36 md:pb-24">
      {/* Soft emerald glow behind the crown */}
      <div
        className="intro-glow absolute inset-0 pointer-events-none bg-[radial-gradient(800px_circle_at_30%_25%,rgba(24,88,68,0.9),transparent_70%)]"
        aria-hidden="true"
      />

      <div className="relative container mx-auto px-7 md:px-8 max-w-7xl grid gap-16 lg:gap-12 lg:grid-cols-[1.1fr_0.9fr] items-center">
      <div className="text-center">
        {/* Crown */}
        <div className="intro-crown mb-6">
          <div
            className="intro-crown-float relative"
            style={{ ["--crown-url" as string]: `url("${crown}")` }}
          >
            <img
              src={crown}
              onError={fallbackToOriginal(crownOriginal)}
              alt="Millan Luxury Cleaning gold crown logo"
              className="w-28 md:w-36 mx-auto drop-shadow-[0_8px_24px_rgba(214,171,41,0.35)] object-contain"
              fetchPriority="high"
              width={144}
              height={144}
            />
            <span className="intro-crown-shine" aria-hidden="true" />
          </div>
        </div>

        {/* Business name */}
        <div aria-hidden="true">
          <div className="font-serif font-semibold text-5xl md:text-7xl tracking-[0.12em] leading-none">
            {"MILLAN".split("").map((ch, i) => (
              <span key={i} className="intro-letter" style={{ animationDelay: `${0.35 + i * 0.08}s` }}>
                <span className="intro-name" style={{ animationDelay: `${2 + i * 0.12}s` }}>{ch}</span>
              </span>
            ))}
          </div>
          <div className="intro-tracking mt-3 text-sm md:text-lg tracking-[0.5em] text-primary font-medium pl-[0.5em] whitespace-nowrap">
            LUXURY CLEANING
          </div>
        </div>

        <GoldDivider />

        <h1 className="intro-fade-up font-serif text-[1.65rem] md:text-4xl font-medium leading-snug mb-5" style={{ animationDelay: "1.5s" }}>
          Luxury house cleaning in Phoenix, Scottsdale &amp; the Valley
        </h1>
        <p className="intro-fade-up text-base md:text-lg text-[#F2EBDD]/75 max-w-xl mx-auto mb-10 md:mb-8 leading-relaxed" style={{ animationDelay: "1.7s" }}>
          Deep cleaning, recurring maid service, and move-in/move-out cleaning.
          <span className="hidden md:inline"> Pick a package, choose a time, and come home to a spotless house.</span>
        </p>

        <div className="intro-fade-up flex flex-col sm:flex-row gap-4 sm:gap-3 justify-center mb-7 md:mb-5" style={{ animationDelay: "1.9s" }}>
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

        <div className="flex flex-row flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#F2EBDD]/80">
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

        <ul className="mt-10 md:mt-8 pt-8 md:pt-6 border-t border-[#F2EBDD]/15 flex flex-col sm:flex-row flex-wrap gap-x-7 gap-y-4 justify-center text-sm text-[#F2EBDD]/85">
          {trust.map((t) => (
            <li key={t.label} className="inline-flex items-center justify-center gap-2">
              <t.icon className="w-4 h-4 text-primary shrink-0" />
              {t.label}
            </li>
          ))}
        </ul>
      </div>

        {/* Photo in an arched gold frame */}
        <div className="intro-fade-up relative mx-auto w-full max-w-[240px] sm:max-w-sm lg:max-w-md" style={{ animationDelay: "1.2s" }}>
          <div className="rounded-t-full rounded-b-2xl border border-primary/50 p-2">
            <div className="rounded-t-full rounded-b-xl overflow-hidden aspect-[3/4]">
              <img
                src={optimizedImage(heroPhoto, 640, 80)}
                srcSet={optimizedSrcSet(heroPhoto, [384, 640, 828], 80)}
                sizes="(min-width: 1024px) 448px, (min-width: 640px) 384px, 240px"
                decoding="async"
                onError={fallbackToOriginal(heroPhoto)}
                alt="A bright, spotless bedroom cleaned by Millan Luxury Cleaning"
                className="h-full w-full object-cover"
                width={600}
                height={800}
              />
            </div>
          </div>
          <div className="absolute -bottom-5 -left-3 md:-left-8 bg-[#F2EBDD] text-[#102F27] px-5 py-3 shadow-2xl">
            <div className="flex text-primary mb-0.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#7a5f12]">5-star rated</p>
          </div>
        </div>
      </div>
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </section>
  );
}
