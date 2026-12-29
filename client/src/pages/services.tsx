import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { HomePackages } from "@/components/HomePackages";
import { seoPages } from "@shared/seoPages";
import { Button } from "@/components/ui/button";
import { KeyRound, Plus, Crown } from "lucide-react";
import { addOnIcon } from "@/data/servicePackages";

const airbnb = [
  { name: "Weekly & Bi-Weekly Turnovers", text: "Regular guest-ready resets between stays, with laundry available." },
  { name: "Reset, Monthly & One-Time", text: "A deeper refresh for rentals that need extra attention." },
  { name: "Final / Move-Out Clean", text: "A full clean when a rental changes hands or closes for the season." },
];

const addOns = [
  "Inside oven",
  "Inside refrigerator",
  "Inside cabinets",
  "Interior windows",
  "Detailed blinds",
  "Baseboards",
  "Pet hair removal",
  "Laundry",
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={seoPages.services.title} description={seoPages.services.description} path={seoPages.services.path} />
      <Navigation />
      <main>
        {/* Header */}
        <header className="forest-luxe text-[#F2EBDD] text-center pt-28 pb-14 md:pt-36 md:pb-16 px-5">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-3">Our services</p>
          <h1 className="font-serif text-3xl md:text-5xl font-semibold mb-3">House Cleaning Services</h1>
          <p className="text-[#F2EBDD]/75 max-w-xl mx-auto">
            Three simple choices: a home cleaning package, Airbnb turnovers, or a monthly membership. Add extras
            when you book.
          </p>
          <nav className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
            {[
              ["#packages", "Home cleaning"],
              ["#airbnb", "Airbnb & rentals"],
              ["#add-ons", "Add-ons"],
              ["#memberships", "Memberships"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full border border-[#F2EBDD]/25 px-4 py-1.5 hover:border-primary hover:text-primary"
              >
                {label}
              </a>
            ))}
          </nav>
        </header>

        {/* 1. Home cleaning packages */}
        <div id="packages" className="scroll-mt-20">
          <HomePackages />
        </div>

        {/* 2. Airbnb */}
        <section id="airbnb" className="scroll-mt-20 bg-card border-y border-border py-14 md:py-20">
          <div className="container mx-auto px-5 md:px-8 max-w-5xl">
            <div className="text-center mb-10">
              <KeyRound className="w-7 h-7 text-primary mx-auto mb-3" />
              <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-2">Airbnb & vacation rentals</h2>
              <p className="text-muted-foreground">Fast, consistent turnovers that protect your reviews.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {airbnb.map((a) => (
                <div key={a.name} className="rounded-2xl border border-border bg-background p-6">
                  <h3 className="font-serif text-xl font-semibold mb-2">{a.name}</h3>
                  <p className="text-sm text-muted-foreground">{a.text}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button asChild className="px-8 font-semibold">
                <a href="/book">Book an Airbnb Turnover</a>
              </Button>
              <a href="/airbnb-cleaning" className="block mt-3 text-sm font-semibold text-[#7a5f12] hover:underline underline-offset-4">
                More about Airbnb cleaning →
              </a>
            </div>
          </div>
        </section>

        {/* 3. Add-ons */}
        <section id="add-ons" className="scroll-mt-20 py-14 md:py-20">
          <div className="container mx-auto px-5 md:px-8 max-w-4xl text-center">
            <Plus className="w-7 h-7 text-primary mx-auto mb-3" />
            <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-2">Add-ons</h2>
            <p className="text-muted-foreground mb-8">Add any of these to your cleaning when you book.</p>
            <ul className="flex flex-wrap justify-center gap-3">
              {addOns.map((a) => (
                <li
                  key={a}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm"
                >
                  <span aria-hidden="true">{addOnIcon(a).emoji}</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Memberships */}
        <section id="memberships" className="scroll-mt-20 pb-16 md:pb-24 px-5">
          <div className="container mx-auto max-w-4xl forest-luxe text-[#F2EBDD] rounded-3xl p-8 md:p-12 text-center">
            <Crown className="w-8 h-8 text-primary mx-auto mb-3" />
            <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-2">Monthly memberships</h2>
            <p className="text-[#F2EBDD]/75 max-w-xl mx-auto mb-6">
              A cleaning plan billed monthly, from $159/month, so your home always feels cared for.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild className="px-8 font-semibold">
                <a href="/memberships">See Memberships</a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="px-8 font-semibold border-2 !border-primary !bg-transparent text-[#F2EBDD] hover:text-[#F2EBDD]"
              >
                <a href="/service-checklist#compare">Compare Packages</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
