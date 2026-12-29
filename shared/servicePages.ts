// Service landing pages (/deep-cleaning, /move-in-move-out-cleaning, /recurring-cleaning, /airbnb-cleaning).
// Used by the React page (client/src/pages/service-landing.tsx), the SEO tags and sitemap
// (shared/seoPages.ts) and the static text Google reads first (scripts/prerender-head.ts).
//
// Only facts, prices and services that already appear elsewhere on the website are used here.
// Prices come from shared/prices.ts (the same "from" prices as the booking page).

import { PRICE_FALLBACKS as P } from "./prices.js";

export type ServicePageKey = "deep" | "move" | "recurring" | "airbnb";

export interface ServicePageSection {
  heading: string;
  body: string[];
}

export interface ServicePage {
  key: ServicePageKey;
  path: string;
  /** Short name for menus and links */
  navLabel: string;
  /** Google title (without the " | Millan Luxury Cleaning" suffix) */
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  h1: string;
  tagline: string;
  intro: string[];
  /** Short highlight list shown near the top (and in the static text) */
  highlights: string[];
  sections: ServicePageSection[];
  /** Which package's "what's included" list to show, from client/src/data/servicePackages.ts */
  packageKey?: "essential" | "deep" | "vip" | "move";
  /** Optional simple options shown as cards instead of (or as well as) a package list */
  options?: { name: string; text: string }[];
  /** Optional plan/price line for the page */
  pricing: string;
  bookHref: string;
  bookLabel: string;
  faqs: { q: string; a: string }[];
  /** Words used in city links, e.g. "Deep cleaning in Mesa" */
  cityLinkLabel: string;
}

export const servicePages: ServicePage[] = [
  {
    key: "deep",
    path: "/deep-cleaning",
    navLabel: "Deep Cleaning",
    seoTitle: `Deep Cleaning in Phoenix & the Valley — From $${P.deepApartment}`,
    seoDescription:
      "Luxury Deep Reset house cleaning in Phoenix and across the Valley: baseboards, blinds, vents, fans, scrubbed bathrooms and detailed kitchens. From $210 for apartments and $380 for houses. Call (623) 432-1660.",
    eyebrow: "Luxury Deep Reset",
    h1: "Deep Cleaning in Phoenix & the Valley",
    tagline: "A meticulous, top-to-bottom clean that resets your whole home.",
    intro: [
      "Our deep cleaning, the Luxury Deep Reset, is a detailed clean from the ceiling fans to the baseboards. It goes well beyond a routine tidy: bathrooms are hard-scrubbed, kitchen surfaces and cabinet fronts are detailed, and the dust that hides on vents, light fixtures, door frames and blinds is cleared away.",
      "Every new client starts with a Luxury Deep Reset. It brings your home up to the Millan standard, so your recurring cleanings afterwards keep it there.",
    ],
    highlights: [
      "Every new client starts here",
      `From $${P.deepApartment} for apartments, $${P.deepHouse} for houses`,
      "Priced by home size, not by the hour",
      "Bonded & insured · eco-friendly, pet-safe products",
    ],
    packageKey: "deep",
    sections: [
      {
        heading: "When to book a deep cleaning",
        body: [
          "A deep cleaning is the right choice for your first visit with us, before or after hosting guests, for a seasonal refresh, or any time your home needs more attention than a regular visit. It is also the clean we use for monthly recurring plans.",
          "Moving out of an empty home? Our Move-In / Move-Out Reset goes even further, with the inside of cabinets, closets and appliances.",
        ],
      },
      {
        heading: "How pricing works",
        body: [
          "Deep cleaning is priced by the size of your home, not by the hour. It starts at $210 for an apartment and $380 for a house. You will see the price for your home's size when you book online, and the final price can vary with your home's size and condition.",
          "Want more? Add the inside of your oven or refrigerator, inside cabinets, interior windows, wall washing, garage or patio cleaning when you book.",
        ],
      },
    ],
    pricing: `From $${P.deepApartment} (apartments) · From $${P.deepHouse} (houses)`,
    bookHref: "/book?choose=deep-cleaning",
    bookLabel: "Book a Deep Cleaning",
    faqs: [
      {
        q: "What is included in a deep cleaning?",
        a: "Everything in our Essential Maintenance cleaning, plus damp-wiped surfaces, wet-dusted baseboards, detailed doors, door frames, blinds, shutters and ceiling fans, hard-scrubbed bathrooms, tubs and showers, detailed kitchen surfaces and cabinet fronts, dusted vents, detailed light fixtures, switch plates, corners and edges, a luxury scent finish and a final quality-control walkthrough.",
      },
      {
        q: "How much does a deep cleaning cost?",
        a: "Deep cleaning starts at $210 for an apartment and $380 for a house. Pricing is based on the size of your home, not by the hour, and the final price can vary with your home's size and condition. You'll see the price for your home's size when you book.",
      },
      {
        q: "Do I need a deep cleaning before recurring service?",
        a: "Yes. Every new client starts with a Luxury Deep Reset at full price. After that, your weekly, bi-weekly or monthly cleanings receive a recurring discount.",
      },
      {
        q: "Is the inside of the oven and fridge included?",
        a: "Not in the standard deep cleaning. You can add the inside of your oven, inside of your refrigerator, inside cabinets and interior windows as add-ons when you book. Our VIP Signature Cleaning includes the inside of the fridge, up to 6 cabinets and up to 4 interior windows.",
      },
    ],
    cityLinkLabel: "Deep cleaning",
  },
  {
    key: "move",
    path: "/move-in-move-out-cleaning",
    navLabel: "Move-In / Move-Out",
    seoTitle: `Move-In / Move-Out Cleaning in Phoenix — From $${P.move}`,
    seoDescription:
      `Move-in and move-out cleaning from $${P.move} in Phoenix, Scottsdale and the Valley, priced by home size: inside cabinets, drawers, closets, fridge and oven, for empty homes. Call (623) 432-1660.`,
    eyebrow: "Luxury Move-In / Move-Out Reset",
    h1: "Move-In / Move-Out Cleaning",
    tagline: "A complete reset of an empty home, ready for the next chapter.",
    intro: [
      "Moving is stressful enough. Our Luxury Move-In / Move-Out Reset takes the cleaning off your list, with a complete clean of an empty home, inside the cabinets, drawers, closets and appliances.",
      "It is built for tenants who want their deposit back, landlords and property managers turning over a rental, and buyers and sellers who want a home that feels truly fresh on move-in day.",
    ],
    highlights: [
      `From $${P.move}, priced by home size`,
      "For empty homes only",
      "Inside cabinets, drawers & closets",
      "Inside the fridge and oven",
    ],
    packageKey: "move",
    sections: [
      {
        heading: "Why the home needs to be empty",
        body: [
          "A move-in / move-out clean reaches every shelf, drawer and closet, which is only possible once furniture and belongings are gone. If you are still living in the home, a Luxury Deep Reset is the better fit.",
        ],
      },
      {
        heading: "How pricing works",
        body: [
          `Move-in / move-out cleaning starts at $${P.move} and is priced by the size of your home, not by the hour. Choose your home's size when you book online to see your price, or ask for a free quote. The final price depends on your home's size and condition. Interior windows, a steam-mop upgrade, wall washing, garage or patio cleaning and heavy debris removal can be added when you book.`,
        ],
      },
    ],
    pricing: `From $${P.move} · priced by home size`,
    bookHref: "/book",
    bookLabel: "Book Move-In / Move-Out",
    faqs: [
      {
        q: "What is included in a move-out cleaning?",
        a: "Surfaces dusted and wet-wiped, baseboards wet-dusted, doors, frames, blinds and shutters detailed, high vents and light fixtures cleaned, floors vacuumed and mopped, inside closets, cabinets and drawers, the inside of the refrigerator and oven, the microwave, stovetop and hood, deep-cleaned bathrooms, mirrors and fixtures, laundry appliance exteriors, and a final vacant-home walkthrough.",
      },
      {
        q: "Does the home need to be empty?",
        a: "Yes. Move-in / move-out cleaning is for empty homes only, so our team can reach inside every cabinet, drawer and closet. If you are still living in the home, book a Luxury Deep Reset instead.",
      },
      {
        q: "Do you clean for landlords and property managers?",
        a: "Yes. We clean for tenants, landlords, buyers and sellers, including apartments, condos, townhomes and houses.",
      },
      {
        q: "How much does move-out cleaning cost?",
        a: `Move-in / move-out cleaning starts at $${P.move}. Pricing is based on the size of your home, and the final price depends on its size and condition. You'll see your price when you choose your home's size while booking online, or you can request a free quote.`,
      },
    ],
    cityLinkLabel: "Move-out cleaning",
  },
  {
    key: "recurring",
    path: "/recurring-cleaning",
    navLabel: "Weekly, Bi-Weekly & Monthly",
    seoTitle: "Weekly, Bi-Weekly & Monthly House Cleaning in Phoenix",
    seoDescription:
      "Recurring maid service in Phoenix, Scottsdale and the Valley: weekly, bi-weekly or monthly house cleaning with up to 20% off after your first deep cleaning. Memberships from $159/month. Call (623) 432-1660.",
    eyebrow: "Recurring maid service",
    h1: "Weekly, Bi-Weekly & Monthly Cleaning",
    tagline: "Your home kept polished on a schedule that fits your life.",
    intro: [
      "With a recurring cleaning plan, you never have to think about it: our team comes on your schedule and your home stays fresh, polished and guest-ready all the time.",
      "Choose weekly or bi-weekly Essential Maintenance cleanings, or a monthly Luxury Deep Reset. Your first visit is a Luxury Deep Reset at full price, and your recurring discount starts with your next cleaning.",
    ],
    highlights: [
      "Weekly: 20% off from your 2nd visit",
      "Bi-weekly: 15% off from your 2nd visit",
      "Monthly: 10% off from your 2nd visit",
      "Memberships from $159/month",
    ],
    packageKey: "essential",
    options: [
      { name: "Weekly", text: "Essential Maintenance cleaning every week, with 20% off from your second visit." },
      { name: "Bi-Weekly", text: "Essential Maintenance cleaning every two weeks, with 15% off from your second visit." },
      { name: "Monthly", text: "A Luxury Deep Reset once a month, with 10% off from your second visit." },
    ],
    sections: [
      {
        heading: "How recurring cleaning works",
        body: [
          "Your first visit is a Luxury Deep Reset, so your home starts at the right standard. After that, our team keeps it there on your schedule. Need to move a visit? Sign in to My Bookings to reschedule online, up to 48 hours before your cleaning.",
        ],
      },
      {
        heading: "Prefer one monthly payment?",
        body: [
          "Our Cleaning Membership is billed monthly, from $159/month, with 1, 2 or 4 cleanings per month. Add the Pet Owner add-on for homes with furry family members, or choose Snowbird Home Care (from $129/month) for a monthly cleaning and home check while you're away.",
        ],
      },
    ],
    pricing: "Up to 20% off recurring visits · Memberships from $159/month",
    bookHref: "/book",
    bookLabel: "Start Recurring Cleaning",
    faqs: [
      {
        q: "How much do recurring cleanings save?",
        a: "After your first Luxury Deep Reset at full price, weekly cleanings are 20% off, bi-weekly cleanings are 15% off, and monthly cleanings are 10% off.",
      },
      {
        q: "What's the difference between weekly, bi-weekly and monthly?",
        a: "Weekly and bi-weekly visits are Essential Maintenance cleanings that keep a home in good shape. Monthly visits are a Luxury Deep Reset, because more builds up between cleanings.",
      },
      {
        q: "Can I reschedule a cleaning?",
        a: "Yes. Sign in to My Bookings with your email to reschedule online, up to 48 hours before your cleaning. Closer than that, call or text us at (623) 432-1660.",
      },
      {
        q: "Do you offer monthly memberships?",
        a: "Yes. Our Cleaning Membership starts at $159/month for 1, 2 or 4 cleanings per month, with an optional Pet Owner add-on. Snowbird Home Care starts at $129/month.",
      },
    ],
    cityLinkLabel: "Recurring cleaning",
  },
  {
    key: "airbnb",
    path: "/airbnb-cleaning",
    navLabel: "Airbnb & Vacation Rentals",
    seoTitle: "Airbnb & Vacation Rental Cleaning in Phoenix & Scottsdale",
    seoDescription:
      "Airbnb and short-term rental cleaning in Phoenix, Scottsdale and the Valley: guest-ready turnovers, deeper resets and final cleans, with laundry available. Rental plans from $432/month. Call (623) 432-1660.",
    eyebrow: "Short-term rentals",
    h1: "Airbnb & Vacation Rental Cleaning",
    tagline: "Fast, consistent turnovers that protect your reviews.",
    intro: [
      "Your guests notice everything. Our Airbnb and vacation rental cleaning gives every arrival a spotless, guest-ready space, so your listing keeps earning the reviews it deserves.",
      "We handle regular turnovers between stays, deeper resets for rentals that need extra attention, and final cleans when a rental changes hands or closes for the season. Laundry is available.",
    ],
    highlights: [
      "Weekly & bi-weekly turnovers",
      "Deeper resets & one-time cleans",
      "Final / move-out cleans",
      "Laundry available",
    ],
    options: [
      { name: "Weekly & Bi-Weekly Turnovers", text: "Regular guest-ready resets between stays, with laundry available." },
      { name: "Reset, Monthly & One-Time", text: "A deeper refresh for rentals that need extra attention." },
      { name: "Final / Move-Out Clean", text: "A full clean when a rental changes hands or closes for the season." },
    ],
    sections: [
      {
        heading: "Short-term rental plan",
        body: [
          "Host often? Our Airbnb / Short-Term Rental Plan is billed monthly, from $432/month, with 4 or 8 turnovers per month, so every guest walks into a spotless space.",
        ],
      },
    ],
    pricing: "Rental plans from $432/month · 4 or 8 turnovers",
    bookHref: "/book",
    bookLabel: "Book an Airbnb Turnover",
    faqs: [
      {
        q: "What Airbnb cleaning services do you offer?",
        a: "Weekly and bi-weekly turnovers between stays, deeper resets and one-time cleanings for rentals that need extra attention, and final / move-out cleans when a rental changes hands or closes for the season.",
      },
      {
        q: "Do you do laundry for rentals?",
        a: "Yes, laundry is available with our Airbnb and vacation rental cleanings.",
      },
      {
        q: "Do you have a monthly plan for hosts?",
        a: "Yes. The Airbnb / Short-Term Rental Plan starts at $432/month and includes 4 or 8 turnovers per month.",
      },
      {
        q: "Which areas do you serve?",
        a: "We clean rentals across the Phoenix Valley, including Phoenix, Scottsdale, Tempe, Mesa, Chandler, Gilbert, Glendale, Peoria and more. See all our service areas.",
      },
    ],
    cityLinkLabel: "Airbnb cleaning",
  },
];

export const servicePageByPath: Record<string, ServicePage> = Object.fromEntries(
  servicePages.map((p) => [p.path, p]),
);
