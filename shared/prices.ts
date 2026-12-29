// One place for the "from" prices shown on the website.
// The booking page shows each Square service's starting price (`price` in /api/services).
// Pages that list prices read those same live values when they load (see servicePrices below);
// the numbers here are only the fallback, and the source for text that can't wait for the API.

export type PriceKey =
  | "essential"
  | "deepApartment"
  | "deepHouse"
  | "vip"
  | "move"
  | "airbnbTurnover"
  | "airbnbReset"
  | "airbnbFinal"
  | "laundry";

export const PRICE_FALLBACKS: Record<PriceKey, number> = {
  essential: 165,
  deepApartment: 210,
  deepHouse: 380,
  vip: 450,
  move: 350,
  airbnbTurnover: 130,
  airbnbReset: 125,
  airbnbFinal: 225,
  laundry: 30,
};

// How each price is found among the Square services (by name, old or new)
const MATCHERS: Record<PriceKey, (title: string) => boolean> = {
  essential: (t) => /basic cleaning|essential maintenance/i.test(t),
  deepApartment: (t) => /deep/i.test(t) && /apartment/i.test(t),
  deepHouse: (t) => /deep/i.test(t) && /house/i.test(t),
  vip: (t) => /vip|signature/i.test(t),
  move: (t) => /move-in|move in/i.test(t) && !/final/i.test(t),
  airbnbTurnover: (t) => /weekly\s*&\s*bi-?weekly/i.test(t),
  airbnbReset: (t) => /reset,?\s*monthly/i.test(t),
  airbnbFinal: (t) => /final\s*\/?\s*move-?out/i.test(t),
  laundry: (t) => /^\W*laundry\W*$/i.test(t.trim()),
};

export interface ResolvedPrice {
  price: number;
  /** Square service id on the booking page, when known */
  serviceId?: number;
}

type ServiceLike = { id: number; title?: string | null; name?: string | null; price?: string | number | null };

/** Live "from" prices from /api/services, falling back to PRICE_FALLBACKS */
export function servicePrices(services?: ServiceLike[] | null): Record<PriceKey, ResolvedPrice> {
  const list = Array.isArray(services) ? services : [];
  const out = {} as Record<PriceKey, ResolvedPrice>;
  for (const key of Object.keys(PRICE_FALLBACKS) as PriceKey[]) {
    const svc = list.find((s) => MATCHERS[key](s.title || s.name || ""));
    const live = svc ? Number(svc.price) : NaN;
    out[key] = { price: live > 0 ? live : PRICE_FALLBACKS[key], serviceId: svc?.id };
  }
  return out;
}

export const formatPrice = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Recurring discounts, from the 2nd visit (after the first Luxury Deep Reset) */
export const RECURRING_DISCOUNTS = { weekly: 20, biweekly: 15, monthly: 10 } as const;

export const PRICE_NOTE = "Final price depends on your home's size and condition.";

/** Monthly plans (signed up through Square links, see /memberships) */
export const MONTHLY_PLANS = [
  {
    key: "membership",
    name: "Cleaning Membership",
    price: 159,
    detail: "1, 2, or 4 cleanings per month",
    href: "https://square.link/u/r7f1RtO1",
  },
  {
    key: "airbnbPlan",
    name: "Airbnb / Short-Term Rental Plan",
    price: 432,
    detail: "4 or 8 turnovers per month",
    href: "https://square.link/u/GuLnXGKa",
  },
  {
    key: "snowbird",
    name: "Snowbird Home Care",
    price: 129,
    detail: "Monthly cleaning and home check while you're away",
    href: "https://square.link/u/5DzXk6AY",
  },
] as const;
