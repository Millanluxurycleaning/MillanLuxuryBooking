// Single source of truth for page-level SEO metadata.
// Used by the React pages (via <PageSEO>) AND by scripts/prerender-head.ts,
// which writes these tags into static HTML at build time so crawlers and
// social previews see the correct title/description/canonical without JS.

import { cityPages, cityPagePath, cityPageTitle, cityPageDescription } from "./cityPages.js";
import { servicePages } from "./servicePages.js";

export const SITE_NAME = "Millan Luxury Cleaning";
export const BASE_URL = "https://millanluxurycleaning.com";
export const DEFAULT_OG_IMAGE =
  "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/static/dark-botanical-bg.png";

export interface SeoPage {
  path: string;
  title: string; // without the " | Millan Luxury Cleaning" suffix
  description: string;
  changefreq?: "daily" | "weekly" | "monthly";
  priority?: number;
  /** Exclude from sitemap / prerender (e.g. noindex pages) */
  hidden?: boolean;
}

export const seoPages = {
  home: {
    path: "/",
    title: "Luxury House Cleaning & Maid Service in Phoenix, Scottsdale & the Valley",
    description:
      "Bonded & insured luxury house cleaning in Phoenix, Scottsdale, Paradise Valley, Glendale, Peoria, Surprise, Chandler, Gilbert & Mesa. Deep, recurring, move-out & Airbnb cleaning. Free estimates: (623) 432-1660.",
    changefreq: "weekly",
    priority: 1.0,
  },
  services: {
    path: "/services",
    title: "House Cleaning Services — Deep Cleaning, Move-Out, Recurring Maid Service & Airbnb",
    description:
      "Deep cleaning, move-in/move-out, apartment cleaning, recurring weekly & biweekly maid service and Airbnb turnovers across Phoenix, Scottsdale, the East Valley and West Valley. Bonded & insured.",
    changefreq: "weekly",
    priority: 0.9,
  },
  book: {
    path: "/book",
    title: "Book a Cleaning — Schedule Online in Minutes",
    description:
      "Book your cleaning online. Choose your service, pick a date and time, and secure your spot. Serving Phoenix, Scottsdale, Chandler, Mesa and the surrounding Valley.",
    changefreq: "monthly",
    priority: 0.8,
  },
  blog: {
    path: "/blog",
    title: "Blog — Cleaning Tips, Guides & Advice",
    description:
      "Cleaning tips, home care guides and checklists from the Millan Luxury Cleaning team in Phoenix, AZ.",
    changefreq: "weekly",
    priority: 0.7,
  },
  memberships: {
    path: "/memberships",
    title: "Cleaning Memberships — Monthly House Cleaning Plans in Phoenix, AZ",
    description:
      "Monthly cleaning memberships from Millan Luxury Cleaning: house cleaning plans from $159/mo, pet owner add-on, Airbnb turnover plans, and snowbird home care across the Phoenix Valley.",
    changefreq: "monthly",
    priority: 0.8,
  },
  serviceChecklist: {
    path: "/service-checklist",
    title: "Cleaning Prices & Packages in Phoenix — Deep Cleaning From $210",
    description:
      "House cleaning prices in Phoenix and the Valley: Essential Maintenance from $165, Luxury Deep Reset from $210, VIP from $450, Move-In/Out from $350, Airbnb from $125, plus recurring discounts. Compare what's included.",
    changefreq: "monthly",
    priority: 0.7,
  },
  partners: {
    path: "/partners",
    title: "Partner With Us — Brand Affiliates & Cleaning Partners",
    description:
      "Join the Millan Luxury Cleaning partner network. Apply as a brand affiliate or cleaning partner and grow alongside a premium Arizona cleaning brand.",
    changefreq: "monthly",
    priority: 0.4,
  },
  fragrances: {
    path: "/fragrances",
    title: "Luxury Fragrances — Handmade Soy Candles, Room Sprays & Car Diffusers",
    description:
      "Shop Millan Luxury handmade fragrances: organic soy candles, room sprays, car diffusers and all-purpose cleaners, crafted with natural luxury scents.",
    changefreq: "monthly",
    priority: 0.5,
  },
  about: {
    path: "/about",
    title: "About Us — Meet the Owner of Millan Luxury Cleaning",
    description:
      "Meet Ivan Millan, founder of Millan Luxury Cleaning: a bonded and insured luxury house cleaning company serving Phoenix, Scottsdale, Paradise Valley and the whole Valley.",
    changefreq: "monthly",
    priority: 0.6,
  },
  reviews: {
    path: "/reviews",
    title: "Reviews — What Phoenix Clients Say About Our House Cleaning",
    description:
      "Read 5-star reviews from Millan Luxury Cleaning clients across Phoenix, Scottsdale, Glendale, Peoria and the Valley.",
    changefreq: "weekly",
    priority: 0.7,
  },
  gallery: {
    path: "/gallery",
    title: "Before & After Gallery — Deep Cleaning, Kitchens & Bathrooms",
    description:
      "See before and after photos of our deep cleaning, move-out cleaning, kitchens and bathrooms across the Phoenix Valley.",
    changefreq: "monthly",
    priority: 0.6,
  },
  faq: {
    path: "/faq",
    title: "House Cleaning FAQ — Pricing, Booking & What's Included",
    description:
      "Answers to common questions about Millan Luxury Cleaning: pricing, booking, packages, add-ons, pets, and service areas in Phoenix and the Valley.",
    changefreq: "monthly",
    priority: 0.6,
  },
  contact: {
    path: "/contact",
    title: "Contact Us — Free Cleaning Quote in Phoenix, AZ",
    description:
      "Contact Millan Luxury Cleaning for a free house cleaning quote in Phoenix, Scottsdale and the Valley. Call or text (623) 432-1660.",
    changefreq: "monthly",
    priority: 0.7,
  },
  serviceAreas: {
    path: "/service-areas",
    title: "Service Areas — House Cleaning Across the Phoenix Valley",
    description:
      "Millan Luxury Cleaning serves 19 Valley cities: Phoenix, Scottsdale, Chandler, Mesa, Gilbert, Tempe, Glendale, Peoria, Goodyear, Queen Creek, Surprise, Paradise Valley and more. Call (623) 432-1660.",
    changefreq: "monthly",
    priority: 0.8,
  },
  getAQuote: {
    path: "/get-a-quote",
    title: "Get a Free House Cleaning Quote — Phoenix & the Valley",
    description:
      "Request a free house cleaning quote from Millan Luxury Cleaning. Deep cleaning, move-in / move-out, recurring and Airbnb cleaning across the Phoenix Valley. Or call (623) 432-1660.",
    changefreq: "monthly",
    priority: 0.8,
  },
} satisfies Record<string, SeoPage>;

// One page per service (/deep-cleaning, /move-in-move-out-cleaning, /recurring-cleaning, /airbnb-cleaning)
export const serviceLandingPages: SeoPage[] = servicePages.map((s) => ({
  path: s.path,
  title: s.seoTitle,
  description: s.seoDescription,
  changefreq: "monthly",
  priority: 0.9,
}));

// One page per city (/cleaning/<city>) for local search
export const cityLandingPages: SeoPage[] = cityPages.map((c) => ({
  path: cityPagePath(c.slug),
  title: cityPageTitle(c),
  description: cityPageDescription(c),
  changefreq: "monthly",
  priority: 0.8,
}));

export const indexablePages: SeoPage[] = [...Object.values(seoPages), ...serviceLandingPages, ...cityLandingPages];
