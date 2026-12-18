import { useEffect } from "react";
import { servicePackages } from "@/data/servicePackages";

// A second, completely different homepage concept ("Maison" style): editorial, quiet, high-end.
// Preview only at /luxury — not linked from the menu.

const B = "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/";
const LOGO = `${B}static/millan-logo%20-%20Edited.png`;
const HERO = `${B}images/7EA82D2F-E177-413E-8D5D-CE33DCBAC003_1_102_o.jpeg`;
const OWNER = `${B}static/owner-photo.jpg`;
const GALLERY = [
  { src: `${B}after/1777444804584.JPG`, label: "Kitchen" },
  { src: `${B}after/1777443821440.JPG`, label: "Living room" },
  { src: `${B}after/1777443436628.JPG`, label: "Bedroom" },
];
const CITIES = [
  "Phoenix", "Scottsdale", "Paradise Valley", "Fountain Hills", "Glendale", "Peoria", "Surprise", "Sun City",
  "Goodyear", "Avondale", "Buckeye", "Litchfield Park", "Chandler", "Gilbert", "Mesa", "Tempe", "Queen Creek",
];
const PRICES: Record<string, string> = { essential: "", deep: "From $210", vip: "", move: "" };
const NUMERALS = ["I", "II", "III", "IV"];
const SUMMARY: Record<string, string> = {
  essential: "Dusting · Floors · Kitchen & baths · Scent finish",
  deep: "Baseboards · Doors · Hard-scrubbed baths · Vents & fixtures",
  vip: "Inside fridge & cabinets · Windows · A free add-on monthly",
  move: "Inside cabinets & closets · Fridge & oven · Vents & switches",
};

const css = `
.lx { --ink:#0f1a16; --forest:#102F27; --emerald:#185844; --ivory:#F2EBDD; --paper:#FAF6EE; --gold:#C9A24A; --gold-2:#E3C77A;
      background:var(--paper); color:var(--ink); font-family: Inter, system-ui, sans-serif; }
.lx .serif { font-family: "Playfair Display", Georgia, serif; }
.lx .caps { text-transform:uppercase; letter-spacing:.32em; font-size:11px; font-weight:500; }
.lx .hair { height:1px; background:linear-gradient(90deg, transparent, var(--gold), transparent); }
.lx .arch { border-radius: 999px 999px 18px 18px; overflow:hidden; }
.lx .btn-gold { display:inline-flex; align-items:center; gap:.6rem; padding:1rem 2.2rem; background:var(--gold); color:var(--forest);
      font-weight:600; letter-spacing:.18em; text-transform:uppercase; font-size:12px; transition:.3s; }
.lx .btn-gold:hover { background:var(--gold-2); }
.lx .btn-line { display:inline-flex; align-items:center; gap:.6rem; padding:1rem 2.2rem; border:1px solid currentColor;
      letter-spacing:.18em; text-transform:uppercase; font-size:12px; transition:.3s; }
.lx .btn-line:hover { background:rgba(201,162,74,.12); }
.lx .marquee { display:flex; gap:3rem; width:max-content; animation: lx-marquee 45s linear infinite; }
@keyframes lx-marquee { to { transform: translateX(-50%); } }
.lx .reveal { animation: lx-rise 1.1s cubic-bezier(.2,.8,.2,1) both; }
@keyframes lx-rise { from { opacity:0; transform: translateY(18px); } to { opacity:1; transform:none; } }
.lx .row:hover .row-arrow { transform: translateX(6px); color: var(--gold); }
@media (prefers-reduced-motion: reduce) { .lx .marquee, .lx .reveal { animation:none; } }
`;

export default function LuxuryConcept() {
  useEffect(() => {
    document.title = "Millan Luxury Cleaning — The Art of a Perfectly Kept Home";
  }, []);
  const packages = ["essential", "deep", "vip", "move"].map((k) => servicePackages.find((p) => p.key === k)!);

  return (
    <div className="lx min-h-screen">
      <style>{css}</style>

      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-50 bg-[#102F27]/95 backdrop-blur text-[#F2EBDD]">
        <div className="mx-auto max-w-7xl px-5 md:px-10 h-16 md:h-20 flex justify-between lg:grid lg:grid-cols-3 items-center">
          <nav className="hidden xl:flex gap-7 caps whitespace-nowrap text-[#F2EBDD]/80">
            <a href="#collection" className="hover:text-[#E3C77A]">Services &amp; Prices</a>
            <a href="#how" className="hover:text-[#E3C77A]">How It Works</a>
            <a href="#atelier" className="hover:text-[#E3C77A]">Our Work</a>
          </nav>
          <a href="/luxury" className="lg:col-start-2 lg:justify-self-center flex items-center gap-2">
            <img src={LOGO} alt="" className="h-8 w-8 object-contain" />
            <span className="serif text-lg md:text-2xl tracking-[0.2em] md:tracking-[0.25em]">MILLAN</span>
          </a>
          <div className="justify-self-end flex items-center gap-5">
            <a href="tel:+16234321660" className="hidden lg:inline caps text-[#F2EBDD]/80 hover:text-[#E3C77A]">(623) 432-1660</a>
            <a href="/book" className="caps whitespace-nowrap border border-[#C9A24A] text-[#E3C77A] px-3 md:px-4 py-2 hover:bg-[#C9A24A] hover:text-[#102F27] transition">
              Book Now
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-[#102F27] text-[#F2EBDD] pt-28 md:pt-36 pb-16 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_80%_20%,rgba(24,88,68,.8),transparent_60%)]" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-10 grid gap-12 lg:grid-cols-[1.1fr_.9fr] items-center">
          <div className="reveal">
            <p className="caps text-[#E3C77A] mb-6">Millan Luxury Cleaning · Phoenix &amp; the Valley</p>
            <h1 className="serif text-4xl md:text-6xl leading-[1.05] font-medium">
              Luxury house cleaning, <em className="text-[#E3C77A]">done right.</em>
            </h1>
            <div className="hair w-40 my-8" />
            <p className="text-[#F2EBDD]/75 text-base md:text-lg max-w-md leading-relaxed">
              We clean houses, apartments and condos: deep cleans, weekly or bi-weekly cleaning, and move-in/move-out
              cleaning. Pick a service, choose a time online, and come home to a spotless house.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <a href="/book" className="btn-gold">Book a Cleaning →</a>
              <a href="#collection" className="btn-line text-[#F2EBDD]">See Services &amp; Prices</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#F2EBDD]/80">
              <li>✓ Bonded &amp; insured</li>
              <li>✓ Eco-friendly, pet-safe products</li>
              <li>✓ 100% satisfaction guarantee</li>
            </ul>
          </div>
          <div className="reveal relative mx-auto w-full max-w-md" style={{ animationDelay: ".25s" }}>
            <div className="arch border border-[#C9A24A]/50 p-2">
              <div className="arch aspect-[3/4]">
                <img src={HERO} alt="A bathroom after a Millan Luxury Cleaning deep clean" className="h-full w-full object-cover" />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 md:-left-10 bg-[#F2EBDD] text-[#102F27] px-6 py-4 shadow-2xl">
              <p className="text-[#C9A24A] tracking-[0.2em]">★★★★★</p>
              <p className="caps mt-1 text-[#8a6d1a]">5-star rated</p>
            </div>
          </div>
        </div>
      </section>

      {/* Cities marquee */}
      <div className="bg-[#0b221c] text-[#F2EBDD]/70 py-4 overflow-hidden border-y border-[#C9A24A]/20">
        <div className="marquee caps">
          <span className="whitespace-nowrap text-[#E3C77A]">Areas we serve:</span>
          {[...CITIES, ...CITIES].map((c, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap">
              {c} <span className="text-[#C9A24A]">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* The Collection */}
      <section id="collection" className="py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-5 md:px-10">
          <div className="text-center mb-14">
            <p className="caps text-[#8a6d1a] mb-4">Services &amp; Prices</p>
            <h2 className="serif text-4xl md:text-5xl">Choose your cleaning</h2>
            <p className="mt-4 text-[#0f1a16]/65">Not sure which one? New clients start with a <strong>Luxury Deep Reset</strong>.</p>
          </div>
          <div className="border-t border-[#102F27]/15">
            {packages.map((p, i) => (
              <a
                key={p.key}
                href="/book"
                className={`row group grid grid-cols-[3rem_1fr_auto] md:grid-cols-[5rem_1fr_14rem_auto] items-center gap-4 md:gap-8 py-8 border-b border-[#102F27]/15 ${
                  p.key === "vip" ? "bg-[#102F27] text-[#F2EBDD] px-4 md:px-8 -mx-4 md:-mx-8" : ""
                }`}
              >
                <span className={`serif text-2xl md:text-3xl ${p.key === "vip" ? "text-[#E3C77A]" : "text-[#C9A24A]"}`}>{NUMERALS[i]}</span>
                <span>
                  {p.key === "vip" && <span className="caps text-[#E3C77A] block mb-1">Our signature</span>}
                  <span className="serif text-2xl md:text-3xl block">{p.shortName}</span>
                  <span className={`block mt-1 text-sm ${p.key === "vip" ? "text-[#F2EBDD]/70" : "text-[#0f1a16]/60"}`}>{p.bestFor}</span>
                </span>
                <span className={`hidden md:block text-sm ${p.key === "vip" ? "text-[#F2EBDD]/70" : "text-[#0f1a16]/60"}`}>
                  {SUMMARY[p.key]}
                </span>
                <span className="flex items-center gap-3">
                  {PRICES[p.key] && <span className="hidden sm:inline caps">{PRICES[p.key]}</span>}
                  <span className={`caps px-4 py-2 border transition ${p.key === "vip" ? "border-[#E3C77A] text-[#E3C77A]" : "border-[#102F27]/40"} group-hover:bg-[#C9A24A] group-hover:text-[#102F27] group-hover:border-[#C9A24A]`}>Book</span>
                </span>
              </a>
            ))}
          </div>
          <p className="text-center mt-10 text-sm text-[#0f1a16]/60">
            Also available: <a href="/services#airbnb" className="underline underline-offset-4">Airbnb cleaning</a>,{" "}
            <a href="/memberships" className="underline underline-offset-4">monthly memberships</a> and{" "}
            <a href="/services#add-ons" className="underline underline-offset-4">add-ons</a> (inside fridge, oven, cabinets…).{" "}
            <a href="/service-checklist" className="underline underline-offset-4 hover:text-[#8a6d1a]">See exactly what's included</a>
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-[#102F27] text-[#F2EBDD] py-20 md:py-24">
        <div className="mx-auto max-w-5xl px-5 md:px-10">
          <div className="text-center mb-12">
            <p className="caps text-[#E3C77A] mb-4">How it works</p>
            <h2 className="serif text-4xl md:text-5xl">Booking takes about a minute</h2>
          </div>
          <div className="grid gap-10 md:grid-cols-3 text-center">
            {[
              ["1", "Choose your service", "Pick a cleaning and your home size. You see the price right away."],
              ["2", "Pick a date & time", "Choose an open time that works for you and book online."],
              ["3", "We clean, you relax", "Our team arrives on time and leaves your home spotless."],
            ].map(([n, t, d]) => (
              <div key={n}>
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A24A] serif text-2xl text-[#E3C77A]">{n}</div>
                <h3 className="serif text-2xl mb-2">{t}</h3>
                <p className="text-[#F2EBDD]/70">{d}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <a href="/book" className="btn-gold">Book a Cleaning →</a>
          </div>
        </div>
      </section>

      {/* The Millan Standard */}
      <section id="standard" className="bg-[#F2EBDD] py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-10">
          <div className="text-center mb-14">
            <p className="caps text-[#8a6d1a] mb-4">Why clients choose us</p>
            <h2 className="serif text-4xl md:text-5xl">The Millan difference</h2>
          </div>
          <div className="grid gap-12 md:grid-cols-3 text-center">
            {[
              ["Trusted team", "Bonded and insured. We respect your home, your privacy and your routine."],
              ["Nothing missed", "We follow a written checklist for your service and do a final walkthrough before we leave."],
              ["Happy guarantee", "If something isn't right, just tell us and we'll come back and fix it."],
            ].map(([t, d], i) => (
              <div key={t}>
                <p className="serif text-5xl text-[#C9A24A] mb-4">{NUMERALS[i]}</p>
                <h3 className="serif text-2xl mb-3">{t}</h3>
                <p className="text-[#0f1a16]/65 leading-relaxed max-w-xs mx-auto">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-5 md:px-10 text-center">
          <p className="text-[#C9A24A] text-xl tracking-[0.3em] mb-8">★★★★★</p>
          <blockquote className="serif text-3xl md:text-5xl leading-tight italic">
            “Absolutely loved coming home to a clean home. Could not recommend enough.”
          </blockquote>
          <p className="caps mt-8 text-[#0f1a16]/60">Erika S. · Millan client</p>
          <a href="/reviews" className="inline-block mt-6 text-sm underline underline-offset-4 hover:text-[#8a6d1a]">Read all reviews</a>
        </div>
      </section>

      {/* Atelier / gallery */}
      <section id="atelier" className="bg-[#102F27] text-[#F2EBDD] py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-10">
          <div className="text-center mb-14">
            <p className="caps text-[#E3C77A] mb-4">Our Work</p>
            <h2 className="serif text-4xl md:text-5xl">Real homes we cleaned</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {GALLERY.map((g, i) => (
              <figure key={g.label} className={i === 1 ? "md:-translate-y-8" : ""}>
                <div className="arch aspect-[3/4] border border-[#C9A24A]/40 p-1.5">
                  <img src={g.src} alt={`${g.label} after cleaning`} className="arch h-full w-full object-cover" loading="lazy" />
                </div>
                <figcaption className="caps text-center mt-4 text-[#F2EBDD]/70">{g.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-5 md:px-10 grid gap-12 md:grid-cols-2 items-center">
          <div className="arch aspect-[4/5] max-w-sm mx-auto w-full">
            <img src={OWNER} alt="Ivan Millan, founder" className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div>
            <p className="caps text-[#8a6d1a] mb-4">The Founder</p>
            <h2 className="serif text-4xl md:text-5xl mb-6">Ivan Millan</h2>
            <p className="text-[#0f1a16]/70 leading-relaxed mb-4">
              Millan Luxury Cleaning was founded on one simple belief: a clean space should feel intentional, elevated,
              and cared for.
            </p>
            <p className="text-[#0f1a16]/70 leading-relaxed">
              Every service is completed with care and pride, as if it were our own home, because luxury lives in the
              details.
            </p>
            <p className="serif italic text-2xl text-[#8a6d1a] mt-6">— Ivan</p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative bg-[#0b221c] text-[#F2EBDD] py-24 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(700px_circle_at_50%_0%,rgba(24,88,68,.9),transparent_70%)]" />
        <div className="relative px-5">
          <img src={LOGO} alt="" className="h-16 w-16 mx-auto mb-6 object-contain" />
          <h2 className="serif text-4xl md:text-6xl mb-4">Ready for a spotless home?</h2>
          <p className="text-[#F2EBDD]/70 mb-10">Book online in about a minute, or call (623) 432-1660.</p>
          <a href="/book" className="btn-gold">Book a Cleaning →</a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0b221c] text-[#F2EBDD]/60 border-t border-[#C9A24A]/20 py-10">
        <div className="mx-auto max-w-7xl px-5 md:px-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="serif tracking-[0.25em] text-[#F2EBDD]">MILLAN LUXURY CLEANING</span>
          <nav className="flex flex-wrap justify-center gap-6 caps">
            <a href="/services" className="hover:text-[#E3C77A]">Services</a>
            <a href="/about" className="hover:text-[#E3C77A]">About</a>
            <a href="/reviews" className="hover:text-[#E3C77A]">Reviews</a>
            <a href="/contact" className="hover:text-[#E3C77A]">Contact</a>
          </nav>
          <span className="text-xs">Phoenix, AZ · (623) 432-1660</span>
        </div>
      </footer>
    </div>
  );
}
