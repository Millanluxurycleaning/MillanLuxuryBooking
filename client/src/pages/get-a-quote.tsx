import { useState, type FormEvent } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2, Phone, Clock, ShieldCheck, Leaf } from "lucide-react";
import { seoPages } from "@shared/seoPages";
import { cityPages } from "@shared/cityPages";
import { servicePages } from "@shared/servicePages";
import { trackEvent } from "@/lib/analytics";

export const quoteServiceOptions = [
  { value: "deep", label: "Deep Cleaning (Luxury Deep Reset)" },
  { value: "move-in-out", label: "Move-In / Move-Out Cleaning" },
  { value: "recurring-weekly", label: "Recurring — Weekly" },
  { value: "recurring-biweekly", label: "Recurring — Bi-Weekly" },
  { value: "recurring-monthly", label: "Recurring — Monthly" },
  { value: "airbnb", label: "Airbnb / Vacation Rental" },
  { value: "vip", label: "VIP Signature Cleaning" },
  { value: "other", label: "Not sure / Other" },
];

export const homeSizeOptions = [
  "Studio or 1 bedroom",
  "2 bedrooms",
  "3 bedrooms",
  "4 bedrooms",
  "5+ bedrooms",
  "Not sure",
];

const selectClass =
  "flex h-12 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function GetAQuotePage() {
  const seo = seoPages.getAQuote;
  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "", serviceType: "", homeSize: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a 10-digit phone number.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/quote-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "Get a Quote page" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Something went wrong.");
      trackEvent("quote_request", { service: form.serviceType, city: form.city, form: "get-a-quote" });
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(`${(err as Error).message} Please try again, or call (623) 432-1660.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={seo.title} description={seo.description} path={seo.path} />
      <Navigation />
      <main>
        <header className="forest-luxe text-[#F2EBDD] text-center pt-28 pb-12 md:pt-36 md:pb-14 px-5">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-3">Free estimate</p>
          <h1 className="font-serif text-3xl md:text-5xl font-semibold mb-3">Get a Free Cleaning Quote</h1>
          <p className="text-[#F2EBDD]/80 max-w-xl mx-auto md:text-lg">
            Tell us a little about your home and we'll send you a personalized quote.
          </p>
        </header>

        <div className="container mx-auto max-w-5xl px-5 md:px-8 py-10 md:py-14 grid gap-10 lg:grid-cols-[1.4fr_1fr] items-start">
          <section className="rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm">
            {done ? (
              <div className="text-center py-8 space-y-4" role="status">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" aria-hidden="true" />
                <h2 className="font-serif text-2xl md:text-3xl font-semibold">Thank you, {form.name.split(" ")[0]}!</h2>
                <p className="text-muted-foreground">
                  We received your request and sent a copy to <strong className="text-foreground">{form.email}</strong>. We'll be in
                  touch with your quote soon.
                </p>
                <p className="text-sm text-muted-foreground">
                  Need it sooner? Call or text{" "}
                  <a href="tel:6234321660" className="text-[#7a5f12] font-semibold">
                    (623) 432-1660
                  </a>
                  .
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <Button asChild className="font-semibold px-8">
                    <a href="/book">Book Now</a>
                  </Button>
                  <Button asChild variant="outline">
                    <a href="/services">See our services</a>
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" aria-label="Free quote request">
                <h2 className="font-serif text-2xl font-semibold">Request your quote</h2>
                <div className="space-y-2">
                  <Label htmlFor="q-name">Name</Label>
                  <Input id="q-name" autoComplete="name" required value={form.name} onChange={set("name")} className="h-12 text-base" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="q-phone">Phone</Label>
                    <Input
                      id="q-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={form.phone}
                      onChange={set("phone")}
                      placeholder="(602) 555-0123"
                      className="h-12 text-base"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="q-email">Email</Label>
                    <Input
                      id="q-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={set("email")}
                      className="h-12 text-base"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="q-city">City</Label>
                    <select id="q-city" required value={form.city} onChange={set("city")} className={selectClass}>
                      <option value="" disabled>
                        Choose your city
                      </option>
                      {cityPages.map((c) => (
                        <option key={c.slug} value={c.city}>
                          {c.city}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="q-size">Home size</Label>
                    <select id="q-size" required value={form.homeSize} onChange={set("homeSize")} className={selectClass}>
                      <option value="" disabled>
                        Choose home size
                      </option>
                      {homeSizeOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="q-type">Type of cleaning</Label>
                  <select id="q-type" required value={form.serviceType} onChange={set("serviceType")} className={selectClass}>
                    <option value="" disabled>
                      Choose a cleaning
                    </option>
                    {quoteServiceOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="q-notes">
                    Anything else? <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Textarea
                    id="q-notes"
                    rows={3}
                    value={form.notes}
                    onChange={set("notes")}
                    placeholder="Bathrooms, pets, preferred dates, add-ons..."
                  />
                </div>
                {error && (
                  <p className="text-sm text-red-700" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" size="lg" className="w-full font-semibold" disabled={busy}>
                  {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  Get My Free Quote
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Prefer to book right away?{" "}
                  <a href="/book" className="text-[#7a5f12] font-semibold">
                    Book online
                  </a>{" "}
                  and see your price instantly.
                </p>
              </form>
            )}
          </section>

          <aside className="space-y-6">
            <div className="rounded-3xl forest-luxe text-[#F2EBDD] p-6 md:p-7 space-y-4">
              <h2 className="font-serif text-2xl font-semibold">Rather talk to us?</h2>
              <p className="text-[#F2EBDD]/80 text-sm">Call or text and we'll help you choose the right cleaning.</p>
              <Button asChild size="lg" className="w-full font-semibold">
                <a href="tel:6234321660">
                  <Phone className="w-4 h-4" aria-hidden="true" /> (623) 432-1660
                </a>
              </Button>
              <ul className="space-y-2.5 pt-2 text-sm text-[#F2EBDD]/85">
                <li className="flex gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" /> Bonded &amp; insured
                </li>
                <li className="flex gap-2">
                  <Leaf className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" /> Eco-friendly, pet-safe products
                </li>
                <li className="flex gap-2">
                  <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" /> Priced by home size, not by the hour
                </li>
              </ul>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6">
              <h2 className="font-serif text-xl font-semibold mb-3">Our services</h2>
              <ul className="space-y-2">
                {servicePages.map((s) => (
                  <li key={s.key}>
                    <a href={s.path} className="text-sm text-[#7a5f12] hover:underline underline-offset-4">
                      {s.h1}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/service-areas" className="text-sm text-[#7a5f12] hover:underline underline-offset-4">
                    Service areas
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
