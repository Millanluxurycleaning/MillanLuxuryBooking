import { Button } from "@/components/ui/button";
import { Check, KeyRound } from "lucide-react";
import { servicePackages } from "@/data/servicePackages";

// Simple, light package cards for the homepage (the full details live on /service-checklist)
const order = ["essential", "deep", "vip", "move"] as const;
const highlights: Record<string, string[]> = {
  essential: ["Dust, vacuum and mop", "Kitchen and bathroom cleaning", "Mirrors and fixtures shined", "Luxury scent finish"],
  deep: ["Everything in Essential", "Baseboards, doors and frames", "Hard-scrubbed bathrooms and tubs", "Blinds, fans, vents and light fixtures"],
  vip: ["Everything in Deep Reset", "Inside fridge and up to 6 cabinets", "Up to 4 interior windows", "1 free add-on every month"],
  move: ["Inside cabinets, drawers and closets", "Inside fridge and oven", "High vents, light fixtures and switches", "Baseboards, doors and blinds"],
};
const tags: Record<string, string> = {
  essential: "Weekly & bi-weekly",
  deep: "Start here",
  vip: "Our signature",
  move: "Empty homes",
};

export function HomePackages() {
  const packages = order.map((k) => servicePackages.find((p) => p.key === k)!).filter(Boolean);

  return (
    <section id="services" className="bg-background py-20 md:py-24">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 md:mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#7a5f12] dark:text-primary font-semibold mb-3">Our packages</p>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold mb-3">Choose your clean</h2>
          <p className="text-muted-foreground text-base md:text-lg">
            Four simple options. Every new client starts with a Luxury Deep Reset.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {packages.map((p) => {
            const vip = p.key === "vip";
            return (
              <div
                key={p.key}
                className={`relative flex flex-col rounded-2xl border p-3.5 sm:p-6 ${
                  vip
                    ? "bg-[#185844] text-white border-primary shadow-xl lg:-translate-y-2"
                    : "bg-card border-border"
                }`}
                data-testid={`home-package-${p.key}`}
              >
                <span
                  className={`self-start text-[9px] sm:text-[11px] font-semibold uppercase tracking-wider rounded-full px-2 sm:px-3 py-0.5 sm:py-1 mb-2.5 sm:mb-4 ${
                    vip ? "bg-primary text-[#102F27]" : "bg-primary/15 text-foreground"
                  }`}
                >
                  {tags[p.key]}
                </span>
                <h3 className="font-serif text-lg leading-tight sm:text-2xl font-semibold mb-1.5 sm:mb-2">{p.shortName}</h3>
                <p className={`hidden sm:block text-sm mb-5 ${vip ? "text-white/75" : "text-muted-foreground"}`}>{p.bestFor}</p>
                <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm mb-4 sm:mb-6 flex-1">
                  {highlights[p.key].map((item) => (
                      <li key={item} className="flex gap-1.5 sm:gap-2 leading-snug">
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
                <Button asChild className="w-full font-semibold h-9 text-sm sm:h-10">
                  <a href="/book">Book Now</a>
                </Button>
                <a
                  href={`/service-checklist#${p.key}`}
                  className={`mt-2 sm:mt-3 text-center text-[11px] sm:text-sm underline underline-offset-4 ${vip ? "text-white/80" : "text-muted-foreground"}`}
                >
                  <span className="sm:hidden">What's included</span>
                  <span className="hidden sm:inline">See everything included</span>
                </a>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 text-sm text-muted-foreground">
          <KeyRound className="w-4 h-4 text-primary" />
          <span>Own an Airbnb or vacation rental?</span>
          <a href="/airbnb-cleaning" className="font-semibold text-foreground underline underline-offset-4">
            See Airbnb turnover cleaning
          </a>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { n: 1, title: "Book online", text: "Pick your package, home size and time. It takes about a minute." },
    { n: 2, title: "We clean", text: "Our team arrives on time and follows your package checklist." },
    { n: 3, title: "You relax", text: "Come home to a spotless space and our signature scent." },
  ];
  return (
    <section className="bg-card border-y border-border py-12 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <h2 className="font-serif text-2xl md:text-4xl font-semibold text-center mb-7 md:mb-10">How it works</h2>
        <div className="grid grid-cols-3 gap-3 md:gap-8 text-center max-w-5xl mx-auto">
          {steps.map((s) => (
            <div key={s.n}>
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-primary text-primary font-serif text-lg md:text-xl font-semibold flex items-center justify-center mx-auto mb-2.5 md:mb-4">
                {s.n}
              </div>
              <h3 className="font-serif text-base md:text-xl font-semibold mb-1 leading-tight">{s.title}</h3>
              <p className="text-muted-foreground text-xs md:text-base leading-snug">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
