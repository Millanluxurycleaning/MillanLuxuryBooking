import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isValidEmail, isValidPhone, missingText } from "@/lib/formChecks";
import { useQuery } from "@tanstack/react-query";
import { format, isSameDay, addDays, startOfDay, endOfDay, startOfMonth, endOfMonth, addMonths, isBefore } from "date-fns";
import { CreditCard, PaymentForm } from "react-square-web-payments-sdk";
import { Navigation } from "@/components/Navigation";
import { PageSEO } from "@/components/PageSEO";
import { seoPages } from "@shared/seoPages";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Sparkles, Home, ShieldCheck, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Star, Copy, Check } from "lucide-react";
import { BookingUpsellCarousel } from "@/components/BookingUpsellCarousel";
import { packageForService, packageByKey, displayServiceName , addOnIcon } from "@/data/servicePackages";
import type { ServiceItem, ServicePricingTier } from "@shared/types";
import { trackEvent } from "@/lib/analytics";

// Square footage pricing tiers
const SQFT_TIERS = [
  { name: "1-999 sq ft", addOn: 0 },
  { name: "1,000-1,499 sq ft", addOn: 50 },
  { name: "1,500-1,999 sq ft", addOn: 90 },
  { name: "2,000-2,499 sq ft", addOn: 120 },
  { name: "2,500-2,999 sq ft", addOn: 140 },
  { name: "3,000-3,499 sq ft", addOn: 200 },
  { name: "3,500-3,999 sq ft", addOn: 250 },
  { name: "4,000-4,499 sq ft", addOn: 290 },
  { name: "4,500-5,000 sq ft", addOn: 320 },
  { name: "5,000+ sq ft", addOn: null }, // Call for estimate
] as const;

// Laundry add-on items (fixed price)
const LAUNDRY_ITEMS = [
  { id: "king-comforter", name: "King Comforter", price: 30 },
  { id: "king-sheets", name: "King Bed Sheets", price: 15 },
  { id: "queen-comforter", name: "Queen Comforter", price: 25 },
  { id: "queen-sheets", name: "Queen Bed Sheets", price: 12 },
  { id: "twin-comforter", name: "Twin/Full Comforter", price: 20 },
  { id: "twin-sheets", name: "Twin/Full Bed Sheets", price: 10 },
  { id: "small-blankets", name: "Small Blankets", price: 6 },
] as const;

// Laundry variable pricing
const LAUNDRY_RATES = {
  regularPerLb: 2.45,
  delicatePerLb: 3.80,
  deliveryPerMile: 0.75,
} as const;

const signatureServiceCopyMap: Record<string, string> = {
  "deep cleaning":
    "A meticulous, top-to-bottom clean designed to reset your home or rental when it needs extra attention.",
  "move-in/move-out":
    "Perfect for transitions — detailed cleaning that prepares your space for inspection, listing, or move-in.",
  "move-in / move-out":
    "Perfect for transitions — detailed cleaning that prepares your space for inspection, listing, or move-in.",
  "move-in / move-out cleaning":
    "Perfect for transitions — detailed cleaning that prepares your space for inspection, listing, or move-in.",
  "move-in/move-out cleaning":
    "Perfect for transitions — detailed cleaning that prepares your space for inspection, listing, or move-in.",
  "basic cleaning":
    "Consistent, guest-ready service to maintain a polished, welcoming space between stays.",
  "weekly & bi-weekly cleaning":
    "Consistent, guest-ready service to maintain a polished, welcoming space between stays.",
  "weekly & biweekly cleaning":
    "Consistent, guest-ready service to maintain a polished, welcoming space between stays.",
  "weekly & bi-weekly cleaning (basic cleaning)":
    "Consistent, guest-ready service to maintain a polished, welcoming space between stays.",
  "airbnb turnovers":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
  "airbnb (only)":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
  "airbnb weekly & biweekly cleaning":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
  "reset, monthly & one time cleaning":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
  "final/ move-out cleaning":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
  "final / move-out cleaning":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
  "standard service offerings":
    "Fast, detailed resets between guests to ensure your rental is spotless, refreshed, and guest-ready every time.",
};

const normalizeServiceName = (name: string) => name.replace(/^[^A-Za-z0-9]+/, "").trim();

const getCuratedServiceCopy = (name: string) => {
  const pkg = packageByKey(packageForService(name));
  if (pkg) return `${pkg.description} ${pkg.bestFor}`;
  const normalized = normalizeServiceName(name).toLowerCase();
  return signatureServiceCopyMap[normalized] ?? null;
};

const formatDescriptionLines = (description: string) => {
  const cleaned = description.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const bulletSplit = cleaned.split("•").map((line) => line.trim()).filter(Boolean);
  if (bulletSplit.length > 1) {
    return bulletSplit;
  }
  const sentenceSplit = cleaned.split(/(?<=\.)\s+/).map((line) => line.trim()).filter(Boolean);
  return sentenceSplit.length > 1 ? sentenceSplit : [cleaned];
};

type AvailabilitySlot = {
  startAt: string | null;
  locationId: string;
  appointmentSegments: {
    teamMemberId: string;
    serviceVariationId: string;
    serviceVariationVersion: string;
    durationMinutes?: number | null;
  }[];
};

type AvailabilityResponse = {
  serviceId: number;
  serviceVariationId: string;
  serviceVariationVersion: string;
  availabilities: AvailabilitySlot[];
};

// Step IDs for the wizard flow
const RECURRING_NOTE =
  "* Your first visit is a Deep Cleaning at full price. Your recurring discount starts with your next cleaning. Final price may vary based on your home's size and condition.";

const STEP_SERVICE = 1;
const STEP_DETAILS = 2;  // Property size / sqft / laundry items
const STEP_DATE = 3;
const STEP_TIME = 4;
const STEP_CONTACT = 5;

export default function BookingPage() {
  const queryParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const initialServiceId = Number(queryParams.get("serviceId"));

  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    Number.isFinite(initialServiceId) && initialServiceId > 0 ? initialServiceId : null,
  );
  const [selectedPricingTier, setSelectedPricingTier] = useState<string | null>(null);
  // Optional extras (e.g. "+ Extra Bedroom") picked on top of the property size, with quantities
  const [extraQuantities, setExtraQuantities] = useState<Record<string, number>>({});
  const [squareFootage, setSquareFootage] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceAddress, setServiceAddress] = useState("");
  const [serviceCity, setServiceCity] = useState("");
  const [serviceState, setServiceState] = useState("AZ");
  const [serviceZip, setServiceZip] = useState("");
  const [notes, setNotes] = useState("");
  // "Deep Cleaning" shows as one choice; picking it asks Apartment or House
  const [showDeepChoice, setShowDeepChoice] = useState(() => queryParams.get("choose") === "deep-cleaning");
  const [frequency, setFrequency] = useState<"one-time" | "weekly" | "bi-weekly" | "monthly">(() => {
    // "frequency" comes from the Home Cleaning page, "plan" from the welcome popup
    const raw = queryParams.get("frequency") ?? queryParams.get("plan");
    const f = raw === "biweekly" ? "bi-weekly" : raw;
    return f === "weekly" || f === "bi-weekly" || f === "monthly" ? f : "one-time";
  });
  const [bookingStatus, setBookingStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingId: number;
    serviceName: string;
    date: string;
    time: string;
  } | null>(null);
  const [reviewClicked, setReviewClicked] = useState(false);
  const [reviewCodeCopied, setReviewCodeCopied] = useState(false);

  // Laundry add-ons state (quantities instead of just selected)
  const [laundryItemQuantities, setLaundryItemQuantities] = useState<Record<string, number>>({});
  const [regularLaundryLbs, setRegularLaundryLbs] = useState("");
  const [delicateLaundryLbs, setDelicateLaundryLbs] = useState("");
  const [deliveryMiles, setDeliveryMiles] = useState("");
  const [needsPickupDelivery, setNeedsPickupDelivery] = useState(false);

  // Wizard step tracking
  const [activeStep, setActiveStep] = useState(STEP_SERVICE);
  const stepRefs: Record<number, React.RefObject<HTMLDivElement>> = {
    [STEP_SERVICE]: useRef<HTMLDivElement>(null),
    [STEP_DETAILS]: useRef<HTMLDivElement>(null),
    [STEP_DATE]: useRef<HTMLDivElement>(null),
    [STEP_TIME]: useRef<HTMLDivElement>(null),
    [STEP_CONTACT]: useRef<HTMLDivElement>(null),
  };

  const scrollToStep = useCallback((step: number) => {
    setTimeout(() => {
      stepRefs[step]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  }, []);

  const { data: rawServices = [], isLoading: servicesLoading } = useQuery<ServiceItem[]>({
    queryKey: ["/api/services"],
  });
  // Show the new package names (e.g. "Basic Cleaning" -> "Essential Maintenance Cleaning"), whatever Square calls them
  const services = useMemo(
    () =>
      (Array.isArray(rawServices) ? rawServices : []).map((s) => ({
        ...s,
        title: s.title ? displayServiceName(s.title) : s.title,
        name: s.name ? displayServiceName(s.name) : s.name,
        pricingTiers: Array.isArray(s.pricingTiers)
          ? (s.pricingTiers as ServicePricingTier[]).map((t) => ({ ...t, name: displayServiceName(t.name) }))
          : s.pricingTiers,
      })),
    [rawServices],
  );

  const isLaundryAddonService = (service: ServiceItem) => {
    const name = (service.title ?? service.name ?? "").toLowerCase();
    return name.includes("comforter") || name.includes("bed sheet");
  };

  const squareServices = services.filter(
    (service) => Boolean(service.squareServiceId) && !isLaundryAddonService(service),
  );

  const selectedService = squareServices.find((s) => s.id === selectedServiceId);

  // Check if this is a laundry service
  const isLaundryService = selectedService?.title?.toLowerCase().includes("laundry") ?? false;

  // Services that use tier-based pricing but don't need a separate sqft input
  const isAddOnOrStandardService = (() => {
    const t = (selectedService?.title ?? selectedService?.name ?? "").toLowerCase();
    return t.includes("add-on") || t.includes("optional add") || t.includes("standard service");
  })();

  // Parse pricing tiers from service
  const pricingTiers = useMemo((): ServicePricingTier[] => {
    if (!selectedService?.pricingTiers) return [];
    try {
      const tiers = selectedService.pricingTiers as ServicePricingTier[];
      return Array.isArray(tiers) ? tiers : [];
    } catch {
      return [];
    }
  }, [selectedService]);

  // Size options vs. extras: tiers named like "+ Extra Bedroom" are add-ons, not a property size
  const isExtraTier = (tier: ServicePricingTier) => /^\s*\+/.test(tier.name) || /\bextra\b/i.test(tier.name);
  // The "Optional Add-ons" service in Square holds the extras (inside fridge, oven, cabinets...).
  // Its options are offered on every cleaning booking under "Any add-ons?".
  const addOnCatalog = useMemo((): ServicePricingTier[] => {
    const svc = squareServices.find((s) => /optional add/i.test(s.title ?? s.name ?? ""));
    const tiers = svc?.pricingTiers as ServicePricingTier[] | undefined;
    return Array.isArray(tiers) ? tiers : [];
  }, [squareServices]);
  const { sizeTiers, extraTiers } = useMemo(() => {
    const extras = pricingTiers.filter(isExtraTier);
    const sizes = pricingTiers.filter((t) => !isExtraTier(t));
    // If a service only has "extra" style options, treat them as normal choices
    if (sizes.length === 0) return { sizeTiers: pricingTiers, extraTiers: [] as ServicePricingTier[] };
    // Hide add-ons the package's checklist already includes (see data/servicePackages.ts); the rest stay
    const includedInService = packageByKey(packageForService(selectedService?.title ?? selectedService?.name))?.hideAddOns ?? [];
    const catalog = addOnCatalog.filter(
      (t) => !includedInService.some((r) => r.test(t.name)) && !extras.some((e) => e.name === t.name),
    );
    // Most-requested extras first so they show without tapping "See all"
    const priority = (n: string) => {
      const i = [/inside fridge w\/o/i, /^inside oven/i, /inside cabinets/i, /interior windows/i, /pet hair/i].findIndex((r) => r.test(n));
      return i === -1 ? 99 : i;
    };
    const ordered = catalog.map((t, i) => ({ t, i })).sort((a, b) => priority(a.t.name) - priority(b.t.name) || a.i - b.i).map((x) => x.t);
    return { sizeTiers: sizes, extraTiers: [...extras, ...ordered] };
  }, [pricingTiers, addOnCatalog, selectedService]);
  const [showAllAddOns, setShowAllAddOns] = useState(false);
  // Shorter labels for the size buttons: when every option starts with the same words
  // ("🫧 Deep Cleaning- 1BR", "🫧 Deep Cleaning- 2BR"), show just the part that differs ("1BR", "2BR")
  const cleanLabel = (str: string) => str.replace(/^[^A-Za-z0-9]+/, "").trim();
  const sizePrefix = useMemo(() => {
    const names = sizeTiers.map((t) => cleanLabel(t.name));
    if (names.length < 2) return "";
    let prefix = names[0];
    for (const n of names) {
      while (prefix && !n.startsWith(prefix)) prefix = prefix.slice(0, -1);
    }
    // Only cut at a separator so we never split a word
    const cut = Math.max(prefix.lastIndexOf("- "), prefix.lastIndexOf("– "), prefix.lastIndexOf(": "));
    return cut > 0 ? prefix.slice(0, cut + 2) : "";
  }, [sizeTiers]);
  const sizeLabel = (name: string) => {
    const label = cleanLabel(name);
    const rest = sizePrefix && label.startsWith(sizePrefix) ? label.slice(sizePrefix.length).trim() : "";
    return rest || label;
  };
  const extrasTotal = useMemo(
    () => extraTiers.reduce((sum, t) => sum + t.price * (extraQuantities[t.name] || 0), 0),
    [extraTiers, extraQuantities],
  );
  const updateExtraQuantity = (name: string, qty: number) =>
    setExtraQuantities((prev) => ({ ...prev, [name]: Math.max(0, Math.min(10, qty)) }));

  // Get square footage add-on price
  const sqftAddOn = useMemo(() => {
    if (!squareFootage) return 0;
    const tier = SQFT_TIERS.find((t) => t.name === squareFootage);
    return tier?.addOn ?? 0;
  }, [squareFootage]);

  // Check if "call for estimate" tier selected
  const requiresEstimate = squareFootage === "5,000+ sq ft";

  // Calculate laundry add-ons total (with quantities)
  const laundryItemsTotal = useMemo(() => {
    let total = 0;
    Object.entries(laundryItemQuantities).forEach(([itemId, qty]) => {
      if (qty > 0) {
        const item = LAUNDRY_ITEMS.find((i) => i.id === itemId);
        if (item) total += item.price * qty;
      }
    });
    return total;
  }, [laundryItemQuantities]);

  const laundryVariableTotal = useMemo(() => {
    let total = 0;
    const regularLbs = parseFloat(regularLaundryLbs) || 0;
    const delicateLbs = parseFloat(delicateLaundryLbs) || 0;
    const miles = parseFloat(deliveryMiles) || 0;

    if (regularLbs > 0) total += regularLbs * LAUNDRY_RATES.regularPerLb;
    if (delicateLbs > 0) total += delicateLbs * LAUNDRY_RATES.delicatePerLb;
    if (needsPickupDelivery && miles > 0) total += miles * LAUNDRY_RATES.deliveryPerMile;

    return total;
  }, [regularLaundryLbs, delicateLaundryLbs, deliveryMiles, needsPickupDelivery]);

  const laundryTotal = laundryItemsTotal + laundryVariableTotal;

  // Calculate base price from tier or service
  const basePrice = useMemo(() => {
    if (selectedPricingTier && pricingTiers.length > 0) {
      const tier = pricingTiers.find((t) => t.name === selectedPricingTier);
      if (tier) return tier.price;
    }
    return selectedService?.price ? Number(selectedService.price) : null;
  }, [selectedPricingTier, pricingTiers, selectedService]);

  // Calculate total price including square footage add-on and laundry
  const selectedPrice = useMemo(() => {
    if (isLaundryService) return laundryTotal > 0 ? laundryTotal : null;
    if (basePrice === null) return null;
    return basePrice + sqftAddOn + extrasTotal;
  }, [basePrice, sqftAddOn, extrasTotal, isLaundryService, laundryTotal]);

  const FREQUENCY_DISCOUNTS: Record<string, number> = {
    "one-time": 0,
    "weekly": 20,
    "bi-weekly": 15,
    "monthly": 10,
  };

  // Recurring discounts only apply to home cleaning plans: the first visit is a Deep Cleaning
  // (full price) and the discount starts with the recurring cleanings after it.
  const selectedTitleLower = (selectedService?.title ?? selectedService?.name ?? "").toLowerCase();
  const isRecurringEligible =
    selectedTitleLower.includes("deep") || selectedTitleLower.includes("basic cleaning") || selectedTitleLower.includes("essential maintenance");
  const effectiveFrequency = isRecurringEligible ? frequency : "one-time";
  const frequencyDiscount = FREQUENCY_DISCOUNTS[effectiveFrequency] ?? 0;
  const recurringPrice = selectedPrice != null && frequencyDiscount > 0
    ? selectedPrice * (1 - frequencyDiscount / 100)
    : null;

  // Square Web Payments SDK for card-on-file
  const applicationId = import.meta.env.VITE_SQUARE_APPLICATION_ID as string | undefined;
  const squareLocationId = import.meta.env.VITE_SQUARE_LOCATION_ID as string | undefined;

  // Reset pricing tier, square footage, and laundry selections when service changes
  useEffect(() => {
    setSelectedPricingTier(null);
    setExtraQuantities({});
    setSquareFootage("");
    setLaundryItemQuantities({});
    setRegularLaundryLbs("");
    setDelicateLaundryLbs("");
    setDeliveryMiles("");
    setNeedsPickupDelivery(false);
  }, [selectedServiceId]);

  // Calendar month navigation
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));
  const today = startOfDay(new Date());
  const maxMonth = startOfMonth(addMonths(today, 12));

  const prevMonth = () => setViewMonth((m) => {
    const prev = addMonths(m, -1);
    return isBefore(prev, startOfMonth(today)) ? m : prev;
  });
  const nextMonth = () => setViewMonth((m) => {
    const next = addMonths(m, 1);
    return isBefore(maxMonth, next) ? m : next;
  });

  // Update laundry item quantity
  const updateLaundryQuantity = (itemId: string, qty: number) => {
    setLaundryItemQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(0, qty),
    }));
  };

  // Find the squareVariationId for the selected pricing tier (if any)
  const selectedTierVariationId = useMemo(() => {
    if (!selectedPricingTier || !pricingTiers.length) return null;
    const tier = pricingTiers.find((t) => t.name === selectedPricingTier);
    return tier?.squareVariationId ?? null;
  }, [selectedPricingTier, pricingTiers]);

  // Month-level query — used only for calendar dot indicators (which dates have slots)
  const calendarQuery = useQuery<AvailabilityResponse>({
    queryKey: ["/api/bookings/availability", selectedServiceId, format(viewMonth, "yyyy-MM"), selectedTierVariationId],
    enabled: Boolean(selectedServiceId),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const monthStart = startOfMonth(viewMonth);
      const startAt = isBefore(monthStart, today) ? today.toISOString() : monthStart.toISOString();
      const endAt = endOfMonth(viewMonth).toISOString();
      const variationParam = selectedTierVariationId
        ? `&variationId=${encodeURIComponent(selectedTierVariationId)}`
        : "";
      const response = await fetch(
        `/api/bookings/availability?serviceId=${selectedServiceId}&startAt=${encodeURIComponent(startAt)}&endAt=${encodeURIComponent(endAt)}${variationParam}`,
      );
      if (!response.ok) throw new Error("Failed to load availability");
      return response.json();
    },
  });

  // Per-date query — real-time fetch when a date is selected, no caching so it matches Square exactly
  const dateQuery = useQuery<AvailabilityResponse>({
    queryKey: ["/api/bookings/availability/date", selectedServiceId, format(selectedDate, "yyyy-MM-dd"), selectedTierVariationId],
    enabled: Boolean(selectedServiceId),
    staleTime: 0,
    gcTime: 0,
    queryFn: async () => {
      // Use the start of the selected day so the query covers only that one day.
      // The server's 12-hour lead-time filter handles removing same-day morning slots.
      const startAt = startOfDay(selectedDate).toISOString();
      const endAt = endOfDay(selectedDate).toISOString();
      const variationParam = selectedTierVariationId
        ? `&variationId=${encodeURIComponent(selectedTierVariationId)}`
        : "";
      const response = await fetch(
        `/api/bookings/availability?serviceId=${selectedServiceId}&startAt=${encodeURIComponent(startAt)}&endAt=${encodeURIComponent(endAt)}${variationParam}`,
      );
      if (!response.ok) throw new Error("Failed to load availability");
      return response.json();
    },
  });

  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedServiceId, selectedDate]);

  const curatedDescription = selectedService
    ? getCuratedServiceCopy(selectedService.title ?? selectedService.name ?? "")
    : null;
  const formattedDescription = selectedService?.description
    ? formatDescriptionLines(selectedService.description)
    : [];

  // Group month-level slots by date — used only for calendar dot indicators
  const availabilitiesByDate = useMemo(() => {
    const slots = calendarQuery.data?.availabilities || [];
    const grouped = new Map<string, AvailabilitySlot[]>();

    slots.forEach((slot) => {
      if (slot.startAt) {
        const dateKey = new Date(slot.startAt).toLocaleDateString("en-CA", { timeZone: "America/Phoenix" });
        const existing = grouped.get(dateKey) || [];
        existing.push(slot);
        grouped.set(dateKey, existing);
      }
    });

    return grouped;
  }, [calendarQuery.data]);

  // Get available dates for the calendar
  const availableDates = useMemo(() => {
    return Array.from(availabilitiesByDate.keys()).map((d) => new Date(d));
  }, [availabilitiesByDate]);

  // Real-time slots filtered to exactly the selected date (in AZ timezone)
  const timesForSelectedDate = useMemo(() => {
    const slots = dateQuery.data?.availabilities ?? [];
    const selectedKey = selectedDate.toLocaleDateString("en-CA", { timeZone: "America/Phoenix" });
    return slots.filter((slot) => {
      if (!slot.startAt) return false;
      return new Date(slot.startAt).toLocaleDateString("en-CA", { timeZone: "America/Phoenix" }) === selectedKey;
    });
  }, [dateQuery.data, selectedDate]);

  // Generate all days in the viewed month
  const calendarDays = useMemo(() => {
    const days: Date[] = [];
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);
    let current = start;
    while (current <= end) {
      days.push(current);
      current = addDays(current, 1);
    }
    return days;
  }, [viewMonth]);

  // --- Step completion checks ---
  // Step 2 (details) is needed for non-laundry services that have pricing tiers or sqft
  // Add-ons and Standard Service Offerings skip sqft — they just need a tier picked
  const needsDetailsStep = selectedService && !isLaundryService;
  const needsLaundryStep = selectedService && isLaundryService;

  const isStep1Complete = Boolean(selectedServiceId && selectedService);
  const isStep2Complete = (() => {
    if (!isStep1Complete) return false;
    if (needsLaundryStep) return laundryTotal > 0;
    if (needsDetailsStep) {
      if (pricingTiers.length > 0) {
        // Add-ons / Standard Services: just pick a tier, no sqft needed
        if (isAddOnOrStandardService) return Boolean(selectedPricingTier);
        return Boolean(selectedPricingTier) && Boolean(squareFootage);
      }
      // No tiers: still need sqft (unless add-on/standard)
      if (isAddOnOrStandardService) return true;
      return Boolean(squareFootage);
    }
    return true;
  })();
  const isStep3Complete = isStep2Complete && (dateQuery.isLoading || timesForSelectedDate.length > 0);
  const isStep4Complete = isStep3Complete && Boolean(selectedSlot);
  const isStep5Reachable = isStep4Complete;

  // Determine the next step the user should go to
  const advanceToStep = useCallback((step: number) => {
    setActiveStep(step);
    scrollToStep(step);
  }, [scrollToStep]);

  // Auto-advance when service is selected
  const prevServiceId = useRef(selectedServiceId);
  useEffect(() => {
    if (selectedServiceId && selectedServiceId !== prevServiceId.current) {
      prevServiceId.current = selectedServiceId;
      if (activeStep === STEP_SERVICE) {
        advanceToStep(STEP_DETAILS);
      }
    }
  }, [selectedServiceId, activeStep, advanceToStep]);

  // Every contact and address field is required before a client can confirm.
  const detailsMissing: string[] = [];
  if (!customerName.trim()) detailsMissing.push("full name");
  if (!isValidEmail(customerEmail)) detailsMissing.push(customerEmail.trim() ? "a valid email" : "email");
  if (!isValidPhone(customerPhone)) detailsMissing.push(customerPhone.trim() ? "a full 10-digit phone number" : "phone number");
  if (!serviceAddress.trim()) detailsMissing.push("street address");
  if (!serviceCity.trim()) detailsMissing.push("city");
  if (!serviceState) detailsMissing.push("state");
  if (!/^\d{5}(-\d{4})?$/.test(serviceZip.trim())) detailsMissing.push(serviceZip.trim() ? "a 5-digit ZIP code" : "ZIP code");

  const handleSubmit = async (sourceId?: string) => {
    if (!selectedServiceId || !selectedSlot?.startAt || !selectedSlot.appointmentSegments.length) {
      return;
    }
    if (detailsMissing.length > 0) {
      setBookingStatus({ success: false, message: `Still needed: ${missingText(detailsMissing)}.` });
      return;
    }

    const segment = selectedSlot.appointmentSegments[0];

    // Build notes with pricing tier, square footage, and laundry info
    const noteParts: string[] = [];
    if (selectedPricingTier) {
      noteParts.push(`Size: ${selectedPricingTier}`);
    }
    if (squareFootage) {
      noteParts.push(`Square Footage: ${squareFootage}`);
    }
    const pickedExtras = extraTiers.filter((t) => (extraQuantities[t.name] || 0) > 0);
    if (pickedExtras.length > 0) {
      noteParts.push(
        `Add-ons: ${pickedExtras
          .map((t) => `${extraQuantities[t.name]}x ${t.name.replace(/^\s*\+\s*/, "")} ($${(t.price * extraQuantities[t.name]).toFixed(2)})`)
          .join(", ")}`,
      );
    }
    // Laundry details
    if (isLaundryService) {
      const laundryDetails: string[] = [];
      // Items with quantities
      const itemsWithQty = LAUNDRY_ITEMS.filter((i) => (laundryItemQuantities[i.id] || 0) > 0);
      if (itemsWithQty.length > 0) {
        laundryDetails.push(`Items: ${itemsWithQty.map((i) => `${laundryItemQuantities[i.id]}x ${i.name} ($${i.price * laundryItemQuantities[i.id]})`).join(", ")}`);
      }
      if (parseFloat(regularLaundryLbs) > 0) {
        laundryDetails.push(`Regular Laundry: ${regularLaundryLbs} lbs @ $${LAUNDRY_RATES.regularPerLb}/lb`);
      }
      if (parseFloat(delicateLaundryLbs) > 0) {
        laundryDetails.push(`Delicate Fabrics: ${delicateLaundryLbs} lbs @ $${LAUNDRY_RATES.delicatePerLb}/lb`);
      }
      if (needsPickupDelivery && parseFloat(deliveryMiles) > 0) {
        laundryDetails.push(`Pick-up/Delivery: ${deliveryMiles} miles @ $${LAUNDRY_RATES.deliveryPerMile}/mile`);
      }
      if (laundryDetails.length > 0) {
        noteParts.push("--- Laundry Details ---");
        noteParts.push(...laundryDetails);
      }
    }
    if (notes) {
      noteParts.push(notes);
    }
    const bookingNotes = noteParts.join("\n");

    setIsSubmitting(true);
    setBookingStatus(null);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          serviceAddress,
          serviceCity,
          serviceState,
          serviceZip,
          notes: bookingNotes,
          serviceId: selectedServiceId,
          startAt: selectedSlot.startAt,
          teamMemberId: segment.teamMemberId,
          serviceVariationId: segment.serviceVariationId,
          serviceVariationVersion: segment.serviceVariationVersion,
          sourceId,
          totalPrice: selectedPrice ?? undefined,
          frequency: effectiveFrequency,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || "Booking failed");
      }

      setBookingStatus({
        success: true,
        message: `Booking confirmed! Reference #${data.bookingId}. You'll receive a confirmation email shortly.`,
      });

      trackEvent("booking_completed", {
        service: selectedService?.title ?? "",
        frequency: effectiveFrequency ?? "",
        value: selectedPrice ?? undefined,
        currency: "USD",
        city: serviceCity,
      });

      setConfirmedBooking({
        bookingId: data.bookingId,
        serviceName: selectedService?.title ?? "your service",
        date: selectedSlot?.startAt ? new Date(selectedSlot.startAt).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/Phoenix" }) : "",
        time: selectedSlot?.startAt ? new Date(selectedSlot.startAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix", hour12: true }) : "",
      });
    } catch (error) {
      setBookingStatus({
        success: false,
        message: error instanceof Error ? error.message : "Booking failed",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={seoPages.book.title} description={seoPages.book.description} path={seoPages.book.path} />
      <Navigation />

      <section className="pt-28 pb-16 px-6">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-primary/10 mb-4">
              <Sparkles className="w-4 h-4 text-[#7a5f12]" />
              <span className="text-sm font-medium text-[#185844]">Premium Booking</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-semibold">Book Your Service</h1>
            <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
              Select a service, pick your preferred date and time, and we'll take care of the rest.
            </p>
            <p className="mt-3 text-sm">
              Not sure what's included?{" "}
              <a
                href="/service-checklist"
                target="_blank"
                rel="noopener"
                className="font-medium text-[#7a5f12] underline underline-offset-4 hover:text-[#185844]"
              >
                View the Service Checklist
              </a>
            </p>
          </div>

          {confirmedBooking ? (
            <div className="max-w-2xl mx-auto space-y-6">
              <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50">
                <CardContent className="pt-6 text-center space-y-4">
                  <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
                  <h2 className="text-2xl font-semibold">Booking Confirmed!</h2>
                  <p className="text-muted-foreground">
                    Reference #{confirmedBooking.bookingId} — You'll receive a confirmation email shortly.
                  </p>
                  <div className="inline-flex flex-col sm:flex-row gap-4 text-sm bg-white/70 rounded-xl px-6 py-4 border border-emerald-200">
                    <span><strong>Service:</strong> {confirmedBooking.serviceName}</span>
                    <span><strong>Date:</strong> {confirmedBooking.date}</span>
                    <span><strong>Time:</strong> {confirmedBooking.time}</span>
                  </div>
                </CardContent>
              </Card>

              <BookingUpsellCarousel
                serviceName={confirmedBooking.serviceName}
                bookingDate={confirmedBooking.date}
                bookingId={confirmedBooking.bookingId}
              />

              {/* Review prompt card */}
              <Card className="overflow-hidden border-0 shadow-lg">
                <div className="p-6 text-center" style={{ background: "linear-gradient(135deg, #1a3a2a 0%, #2d5a3d 50%, #1e4030 100%)" }}>
                  <div className="flex justify-center gap-1 mb-3">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-white mb-1">
                    Loved our service?
                  </h3>
                  <p className="text-sm text-white/70 mb-4 leading-relaxed">
                    Leave us a Google review and get <strong className="text-white">5% off</strong> your next booking!
                  </p>

                  {reviewClicked ? (
                    <div className="space-y-3">
                      <p className="text-xs text-white/60">Thank you! Use this code on your next booking:</p>
                      <div className="rounded-xl bg-white/10 border border-white/20 px-4 py-3 flex items-center justify-between gap-3 mx-auto max-w-xs">
                        <span className="text-lg font-mono font-bold tracking-widest text-amber-300">REVIEW5</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText("REVIEW5").then(() => {
                              setReviewCodeCopied(true);
                              setTimeout(() => setReviewCodeCopied(false), 2000);
                            });
                          }}
                          className="flex items-center gap-1 text-xs font-medium text-white/60 hover:text-white transition-colors"
                        >
                          {reviewCodeCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          {reviewCodeCopied ? "Copied!" : "Copy"}
                        </button>
                      </div>
                      <p className="text-[11px] text-white/40">Valid for one use on your next service booking.</p>
                    </div>
                  ) : (
                    <a
                      href="https://www.google.com/maps/search/Millan+Luxury+Cleaning+Phoenix+AZ/@33.45,-112.07,15z"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setReviewClicked(true)}
                      className="inline-flex items-center gap-2 h-11 px-8 rounded-xl font-semibold text-sm text-[#1a3a2a] transition-opacity hover:opacity-90"
                      style={{ background: "linear-gradient(90deg, #d4af37, #f0d060)" }}
                    >
                      Leave a Google Review
                    </a>
                  )}
                </div>
              </Card>

            </div>
          ) : (
          <div className="max-w-3xl mx-auto space-y-4">

            {/* ───── STEP 1: Select a Service ───── */}
            <div ref={stepRefs[STEP_SERVICE]} className="scroll-mt-24">
              <Card className={`border-2 transition-all ${activeStep === STEP_SERVICE ? "border-primary/50 shadow-lg shadow-primary/10" : isStep1Complete ? "border-emerald-200" : "border-transparent"}`}>
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => setActiveStep(STEP_SERVICE)}
                >
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {isStep1Complete && activeStep !== STEP_SERVICE ? (
                        <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                      ) : (
                        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#185844] to-[#102F27] flex items-center justify-center text-white text-sm font-bold">1</span>
                      )}
                      Select a Service
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {isStep1Complete && activeStep !== STEP_SERVICE && (
                        <span className="text-sm text-[#7a5f12] font-medium">{selectedService?.title}</span>
                      )}
                      <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${activeStep === STEP_SERVICE ? "rotate-180" : ""}`} />
                    </div>
                  </CardHeader>
                </button>
                {activeStep === STEP_SERVICE && (
                  <CardContent className="pt-0 space-y-6">
                    {servicesLoading && <p className="text-sm text-muted-foreground">Loading services...</p>}
                    {!servicesLoading && (() => {
                      const isAirbnbTurnover = (title: string) => {
                        if (packageForService(title)) return false;
                        const t = title.toLowerCase();
                        return t.includes("weekly") || t.includes("bi-weekly") || t.includes("biweekly") ||
                          t.includes("reset") || t.includes("monthly") || t.includes("one time") || t.includes("one-time") ||
                          t.includes("final");
                      };
                      const isResidential = (title: string) => {
                        const t = title.toLowerCase();
                        return t.includes("deep") || t.includes("move-in") || t.includes("move in") ||
                          t.includes("move-out") || t.includes("move out") || t.includes("basic") ||
                          t.includes("essential maintenance") || t.includes("vip") || t.includes("signature");
                      };
                      // Items that aren't a cleaning a client books on its own (add-ons are offered in step 2)
                      const hiddenFromList = (title: string) => /optional add|cleanquote|standard service/i.test(title);
                      const airbnbServices = squareServices.filter((s) => isAirbnbTurnover(s.title ?? s.name ?? ""));
                      // Basic Cleaning is for recurring clients only (booked from the Home Cleaning page), so it's
                      // hidden from this list unless it was already chosen there
                      const isBasicCleaning = (s: typeof squareServices[0]) =>
                        /basic cleaning|essential maintenance/.test((s.title ?? s.name ?? "").toLowerCase()) && s.id !== selectedServiceId;
                      // Packages in order: Essential Maintenance → Luxury Deep Reset → VIP → Move-In / Move-Out
                      // VIP (the flagship) shows first and full width
                      const packageOrder = ["vip", "essential", "deep", "move"];
                      const orderOf = (s: typeof squareServices[0]) => {
                        const i = packageOrder.indexOf(packageForService(s.title ?? s.name) ?? "");
                        return i === -1 ? 99 : i;
                      };
                      void isBasicCleaning;
                      const residentialServices = squareServices
                        .filter((s) => !isAirbnbTurnover(s.title ?? s.name ?? "") && isResidential(s.title ?? s.name ?? ""))
                        .map((s, i) => ({ s, i }))
                        .sort((a, b) => orderOf(a.s) - orderOf(b.s) || a.i - b.i)
                        .map((x) => x.s);
                      const otherServices = squareServices.filter(
                        (s) =>
                          !isAirbnbTurnover(s.title ?? s.name ?? "") &&
                          !isResidential(s.title ?? s.name ?? "") &&
                          !hiddenFromList(s.title ?? s.name ?? ""),
                      );
                      const chooseService = (id: number) => {
                        setSelectedServiceId(id);
                        setTimeout(() => {
                          setActiveStep(STEP_DETAILS);
                          scrollToStep(STEP_DETAILS);
                        }, 300);
                      };
                      const titleOf = (s: typeof squareServices[0]) => s.title ?? s.name ?? "";
                      const deepServices = residentialServices.filter((s) => titleOf(s).toLowerCase().includes("deep"));
                      const deepTypeLabel = (title: string) => {
                        const parts = title.replace(/^[^A-Za-z0-9]+/, "").trim().split(/\s*[-–—]\s*/);
                        return parts.length > 1 ? parts[parts.length - 1].trim() : title;
                      };
                      const renderDeepCleaningChoice = () => {
                        const isSelected = deepServices.some((s) => s.id === selectedServiceId);
                        const minPrice = Math.min(...deepServices.map((s) => Number(s.price ?? Infinity)));
                        return (
                          <div
                            key="deep-cleaning"
                            className={`rounded-xl border-2 px-3 py-3 md:px-4 md:py-3.5 text-left transition-all ${
                              isSelected || showDeepChoice ? "col-span-2 md:col-span-1 " : ""}${
                              isSelected || showDeepChoice
                                ? "border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg shadow-primary/10"
                                : "border-border hover:border-primary/60 hover:shadow-md"
                            }`}
                          >
                            <button type="button" className="w-full text-left flex flex-col md:flex-row items-start gap-2 md:gap-3" onClick={() => setShowDeepChoice((v) => !v)}>
                              <span className="flex h-9 w-9 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xl md:text-2xl" aria-hidden="true">🫧</span>
                              <span className="min-w-0 flex-1">
                                <span className="mb-1 inline-block rounded-full bg-primary/20 px-2 py-0.5 text-[0.55rem] md:text-[0.65rem] font-semibold uppercase tracking-wide md:tracking-wider whitespace-nowrap">
                                  Start here
                                </span>
                                <span className="block text-sm md:text-base font-semibold leading-snug">Luxury Deep Reset Cleaning</span>
                                <span className="hidden md:block text-xs text-muted-foreground mt-0.5">For first visits, monthly and one-time cleanings</span>
                                {Number.isFinite(minPrice) && (
                                  <span className="block text-xs md:text-sm font-bold mt-1 text-[#7a5f12]">From ${minPrice.toFixed(0)}</span>
                                )}
                              </span>
                            </button>
                            {(showDeepChoice || isSelected) && (
                              <div className="mt-3 space-y-2">
                                <p className="text-sm font-medium">Choose your home type:</p>
                                <div className="grid grid-cols-2 gap-2">
                                  {deepServices.map((s) => (
                                    <button
                                      key={s.id}
                                      type="button"
                                      onClick={() => chooseService(s.id)}
                                      className={`rounded-lg border-2 px-3 py-2 text-sm font-semibold transition-all ${
                                        selectedServiceId === s.id
                                          ? "border-primary bg-white text-[#185844]"
                                          : "border-border bg-background hover:border-primary/60"
                                      }`}
                                    >
                                      {deepTypeLabel(titleOf(s))}
                                      {s.displayPrice && s.price && (
                                        <span className="block text-xs font-normal text-muted-foreground">
                                          from ${Number(s.price).toFixed(0)}
                                        </span>
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      };
                      type ResidentialItem = typeof squareServices[0] | "deep-cleaning";
                      const residentialItems: ResidentialItem[] = deepServices.length > 1
                        ? residentialServices.flatMap<ResidentialItem>((s) =>
                            s.id === deepServices[0].id ? ["deep-cleaning" as const] : deepServices.some((d) => d.id === s.id) ? [] : [s],
                          )
                        : residentialServices;
                      const serviceIcon = (title: string) => {
                        const pkg = packageByKey(packageForService(title));
                        if (pkg) return pkg.emoji;
                        if (isAirbnbTurnover(title)) return /final|move/i.test(title) ? "🗝️" : /weekly/i.test(title) ? "🔁" : "🔑";
                        if (/laundry/i.test(title)) return "🧺";
                        return "✨";
                      };
                      const cleanTitle = (title: string) => title.replace(/^[^A-Za-z0-9]+/, "").replace(/[^A-Za-z0-9)]+$/, "").trim();
                      const renderServiceButton = (service: typeof squareServices[0]) => {
                        const title = service.title ?? service.name ?? "";
                        const pkgKey = packageForService(title);
                        const pkg = packageByKey(pkgKey);
                        const isVip = pkgKey === "vip";
                        const selected = selectedServiceId === service.id;
                        return (
                        <button
                          key={service.id}
                          onClick={() => chooseService(service.id)}
                          className={`relative flex flex-col md:flex-row items-start gap-2 md:gap-3 rounded-xl border-2 px-3 py-3 md:px-4 md:py-3.5 text-left transition-all ${
                            isVip
                              ? `bg-[#185844] text-[#F2EBDD] ${selected ? "border-primary ring-2 ring-primary/60" : "border-[#185844] hover:border-primary"}`
                              : selected
                                ? "border-primary bg-primary/10 shadow-sm"
                                : "border-border bg-card hover:border-primary/60"
                          }`}
                          data-testid={isVip ? "button-service-vip" : undefined}
                        >
                          <span
                            className={`flex h-9 w-9 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-full text-xl md:text-2xl ${isVip ? "bg-[#F2EBDD]/15" : "bg-primary/15"}`}
                            aria-hidden="true"
                          >
                            {serviceIcon(title)}
                          </span>
                          <span className="min-w-0 flex-1">
                            {isVip && (
                              <span className="mb-1 inline-block rounded-full bg-primary px-2 py-0.5 text-[0.55rem] md:text-[0.65rem] font-semibold uppercase tracking-wide md:tracking-wider whitespace-nowrap text-[#102F27]">
                                Our Signature
                              </span>
                            )}
                            {pkgKey === "essential" && (
                              <span className="mb-1 inline-block rounded-full bg-primary/20 px-2 py-0.5 text-[0.55rem] md:text-[0.65rem] font-semibold uppercase tracking-wide md:tracking-wider whitespace-nowrap">
                                Returning clients
                              </span>
                            )}
                            <span className="block text-sm md:text-base font-semibold leading-snug">{cleanTitle(title)}</span>
                            {pkg && (
                              <span className={`hidden md:block text-xs mt-0.5 ${isVip ? "text-[#F2EBDD]/70" : "text-muted-foreground"}`}>
                                {pkg.bestFor.replace(/^Best for /, "For ").replace(/\.$/, "")}
                              </span>
                            )}
                            {service.displayPrice && service.price && (
                              <span className={`block text-xs md:text-sm font-bold mt-1 ${isVip ? "text-primary" : "text-[#7a5f12]"}`}>
                                From ${Number(service.price).toFixed(0)}
                              </span>
                            )}
                          </span>
                        </button>
                        );
                      };
                      return (
                        <>
                          {residentialServices.length > 0 && (
                            <div>
                              <div className="mb-3">
                                <p className="font-serif text-lg font-semibold">Home Cleaning</p>
                                <p className="text-xs text-muted-foreground">Houses, apartments and condos. New clients start with a Luxury Deep Reset.</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2 md:gap-3">
                                {residentialItems.map((item) =>
                                  item === "deep-cleaning" ? renderDeepCleaningChoice() : renderServiceButton(item),
                                )}
                              </div>
                            </div>
                          )}
                          {airbnbServices.length > 0 && (
                            <div>
                              <div className="mb-3 pt-5 border-t border-border">
                                <p className="font-serif text-lg font-semibold">Airbnb & Vacation Rentals</p>
                                <p className="text-xs text-muted-foreground">Guest-ready turnovers for short-term rentals.</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2 md:gap-3">
                                {airbnbServices.map(renderServiceButton)}
                              </div>
                            </div>
                          )}
                          {otherServices.length > 0 && (
                            <div>
                              <div className="mb-3 pt-5 border-t border-border">
                                <p className="font-serif text-lg font-semibold">Laundry & More</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2 md:gap-3">
                                {otherServices.map(renderServiceButton)}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </CardContent>
                )}
              </Card>
            </div>

            {/* Service Description (shows between step 1 and 2 when service selected) */}
            {(() => {
              if (!selectedService || activeStep < STEP_DETAILS) return null;
              const pkg = packageByKey(packageForService(selectedService.title ?? selectedService.name));
              // The four packages use the same description and checklist as the Service Checklist page
              if (pkg) {
                const preview = pkg.included.slice(0, 6);
                return (
                  <div
                    className={`rounded-xl border px-5 py-4 bg-gradient-to-br from-primary/10 to-primary/5 ${
                      pkg.featured ? "border-amber-300" : "border-border/70"
                    }`}
                    data-testid="service-description"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#7a5f12]">Service Description</p>
                    {pkg.featured && (
                      <span className="mt-2 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Our Flagship Service
                      </span>
                    )}
                    <p className="mt-2 font-semibold text-foreground">
                      {pkg.emoji} {pkg.name}
                    </p>
                    <p className="mt-1 text-sm text-foreground">{pkg.description}</p>
                    <p className="mt-1 text-sm italic text-muted-foreground">{pkg.bestFor}</p>
                    {pkg.key === "essential" && (
                      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                        Essential Maintenance is for clients who've already had their first Luxury Deep Reset. New to Millan?
                        Start with a Luxury Deep Reset.
                        <button
                          type="button"
                          onClick={() => {
                            setShowDeepChoice(true);
                            setActiveStep(STEP_SERVICE);
                            scrollToStep(STEP_SERVICE);
                          }}
                          className="mt-2 block font-semibold text-[#185844] underline underline-offset-4"
                          data-testid="button-switch-to-deep"
                        >
                          Switch to Luxury Deep Reset →
                        </button>
                      </div>
                    )}
                    {pkg.includedIntro && <p className="mt-3 text-sm font-semibold text-[#185844]">{pkg.includedIntro}</p>}
                    <ul className={`${pkg.includedIntro ? "mt-1.5" : "mt-3"} grid gap-x-4 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2`}>
                      {preview.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="text-emerald-600">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {pkg.included.length > preview.length && (
                      <p className="mt-1.5 text-xs text-muted-foreground">+ {pkg.included.length - preview.length} more included</p>
                    )}
                    <a
                      href={`/service-checklist#${pkg.key}`}
                      target="_blank"
                      rel="noopener"
                      className="mt-3 inline-block text-sm font-medium text-[#7a5f12] underline underline-offset-4 hover:text-[#185844]"
                    >
                      See everything included and the add-ons →
                    </a>
                  </div>
                );
              }
              if (!selectedService.description) return null;
              return (
              <div className="rounded-xl border border-border/70 bg-gradient-to-br from-primary/10 to-primary/5 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7a5f12]">Service Description</p>
                {curatedDescription && (
                  <p className="mt-2 text-sm text-foreground font-medium">{curatedDescription}</p>
                )}
                {formattedDescription.length > 0 && (
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground leading-relaxed">
                    {formattedDescription.map((line, index) => (
                      <li key={`${selectedService.id}-detail-${index}`} className="flex gap-2">
                        <span className="text-primary mt-0.5">&bull;</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <a
                  href="/service-checklist"
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-block text-sm font-medium text-[#7a5f12] underline underline-offset-4 hover:text-[#185844]"
                >
                  See what's included and what's not →
                </a>
              </div>
              );
            })()}

            {/* ───── STEP 2: Property Details / Laundry ───── */}
            {isStep1Complete && (
              <div ref={stepRefs[STEP_DETAILS]} className="scroll-mt-24">
                <Card className={`border-2 transition-all ${
                  activeStep === STEP_DETAILS ? "border-primary/50 shadow-lg shadow-primary/10"
                  : isStep2Complete ? "border-emerald-200"
                  : "border-transparent opacity-60"
                }`}>
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => isStep1Complete && setActiveStep(STEP_DETAILS)}
                  >
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        {isStep2Complete && activeStep !== STEP_DETAILS ? (
                          <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                        ) : (
                          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#185844] to-[#102F27] flex items-center justify-center text-white text-sm font-bold">2</span>
                        )}
                        {isLaundryService ? (
                          <><span className="text-xl">🧺</span> Laundry Items & Services</>
                        ) : (
                          <><Home className="w-5 h-5 text-[#7a5f12]" /> Property Details</>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        {isStep2Complete && activeStep !== STEP_DETAILS && (
                          <span className="text-sm text-[#7a5f12] font-medium">
                            {isLaundryService
                              ? `$${laundryTotal.toFixed(2)}`
                              : `${squareFootage}${selectedPricingTier ? ` / ${selectedPricingTier}` : ""}`}
                          </span>
                        )}
                        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${activeStep === STEP_DETAILS ? "rotate-180" : ""}`} />
                      </div>
                    </CardHeader>
                  </button>

                  {activeStep === STEP_DETAILS && (
                    <CardContent className="pt-0 space-y-6">
                      {/* Non-laundry: Pricing tiers + sqft */}
                      {!isLaundryService && (
                        <>
                          {pricingTiers.length > 0 && (
                            <>
                              <div>
                                <Label className="text-sm font-semibold mb-3 block">Select Property Size</Label>
                                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
                                  {sizeTiers.map((tier) => (
                                    <button
                                      key={tier.name}
                                      onClick={() => setSelectedPricingTier(tier.name)}
                                      className={`rounded-xl border-2 px-3 py-3 text-left transition-all ${
                                        selectedPricingTier === tier.name
                                          ? "border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg shadow-primary/10"
                                          : "border-border hover:border-primary/60 hover:shadow-md"
                                      }`}
                                    >
                                      <p className="text-sm font-semibold leading-snug">{sizeLabel(tier.name)}</p>
                                      <p className="text-sm text-[#7a5f12] font-bold mt-1">${tier.price.toFixed(2)}</p>
                                      {tier.description && (
                                        <p className="text-xs text-muted-foreground mt-1">{tier.description}</p>
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              {extraTiers.length > 0 && (
                                <div className="border-t pt-4">
                                  {(() => {
                                    const pickedCount = extraTiers.filter((t) => (extraQuantities[t.name] || 0) > 0).length;
                                    return (
                                      <button
                                        type="button"
                                        onClick={() => setShowAllAddOns((v) => !v)}
                                        aria-expanded={showAllAddOns}
                                        className={`w-full flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-all ${
                                          showAllAddOns || pickedCount > 0
                                            ? "border-primary bg-primary/10"
                                            : "border-primary/40 hover:border-primary"
                                        }`}
                                        data-testid="button-toggle-addons"
                                      >
                                        <span>
                                          <span className="block text-sm font-semibold">
                                            ✨ Add-ons{pickedCount > 0 ? ` (${pickedCount} added${extrasTotal > 0 ? `, +$${extrasTotal.toFixed(2)}` : ""})` : ""}
                                          </span>
                                          <span className="block text-xs text-muted-foreground mt-0.5">
                                            Inside fridge, oven, cabinets, windows & more
                                          </span>
                                        </span>
                                        <ChevronDown className={`w-5 h-5 text-primary transition-transform ${showAllAddOns ? "rotate-180" : ""}`} />
                                      </button>
                                    );
                                  })()}
                                  {packageForService(selectedService?.title ?? selectedService?.name) === "vip" && (
                                    <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                                      👑 VIP perk: one add-on is free every month. Pick it here and note it in Special Requests, and we'll take it off your visit.
                                    </p>
                                  )}
                                  {showAllAddOns && (
                                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5 mt-3">
                                    {extraTiers.map((tier) => {
                                      const qty = extraQuantities[tier.name] || 0;
                                      const label = tier.name.replace(/^\s*\+\s*/, "");
                                      const icon = addOnIcon(label);
                                      return (
                                        <div
                                          key={tier.name}
                                          className={`relative rounded-xl border-2 px-1.5 pt-2.5 pb-2 text-center transition-all ${
                                            qty > 0 ? "border-primary bg-primary/10 shadow-sm" : "border-border bg-card hover:border-primary/60"
                                          }`}
                                        >
                                          {qty > 0 && (
                                            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                                              ✓
                                            </span>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => updateExtraQuantity(tier.name, qty > 0 ? 0 : 1)}
                                            className="w-full"
                                            data-testid={`button-extra-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                                          >
                                            <span
                                              className={`mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-full text-lg ${icon.bg}`}
                                              aria-hidden="true"
                                            >
                                              {icon.emoji}
                                            </span>
                                            <p className="text-[11px] sm:text-xs font-semibold leading-tight">{label}</p>
                                            <p className="text-[11px] sm:text-xs font-bold mt-0.5 text-[#7a5f12]">+${tier.price.toFixed(2)}</p>
                                          </button>
                                          {qty > 0 && (
                                            <div className="mt-1.5 flex items-center justify-center gap-2">
                                              <button
                                                type="button"
                                                aria-label={`One less ${label}`}
                                                onClick={() => updateExtraQuantity(tier.name, qty - 1)}
                                                className="h-6 w-6 rounded-full border border-primary text-foreground text-xs font-bold leading-none"
                                              >
                                                −
                                              </button>
                                              <span className="text-xs font-semibold w-3 text-center">{qty}</span>
                                              <button
                                                type="button"
                                                aria-label={`One more ${label}`}
                                                onClick={() => updateExtraQuantity(tier.name, qty + 1)}
                                                className="h-6 w-6 rounded-full border border-primary text-foreground text-xs font-bold leading-none"
                                              >
                                                +
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                  )}
                                </div>
                              )}
                              {!isAddOnOrStandardService && (
                              <div className="border-t pt-4">
                                <Label className="text-sm font-medium">Property Square Footage</Label>
                                <Select value={squareFootage} onValueChange={setSquareFootage}>
                                  <SelectTrigger className="mt-2 max-w-sm">
                                    <SelectValue placeholder="Select square footage range" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {SQFT_TIERS.map((tier) => (
                                      <SelectItem key={tier.name} value={tier.name}>
                                        {tier.name}
                                        {tier.addOn !== null ? (
                                          tier.addOn > 0 ? ` (+$${tier.addOn})` : " (included)"
                                        ) : " — Call for estimate"}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                {requiresEstimate && (
                                  <p className="text-sm text-amber-600 mt-2">
                                    For properties over 5,000 sq ft, please call for a private estate estimate.
                                  </p>
                                )}
                              </div>
                              )}
                            </>
                          )}

                          {pricingTiers.length === 0 && !isAddOnOrStandardService && (
                            <div>
                              <Label className="text-sm font-medium">Property Square Footage</Label>
                              <Select value={squareFootage} onValueChange={setSquareFootage}>
                                <SelectTrigger className="mt-2 max-w-sm">
                                  <SelectValue placeholder="Select square footage range" />
                                </SelectTrigger>
                                <SelectContent>
                                  {SQFT_TIERS.map((tier) => (
                                    <SelectItem key={tier.name} value={tier.name}>
                                      {tier.name}
                                      {tier.addOn !== null ? (
                                        tier.addOn > 0 ? ` (+$${tier.addOn})` : " (included)"
                                      ) : " — Call for estimate"}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {requiresEstimate && (
                                <p className="text-sm text-amber-600 mt-3">
                                  For properties over 5,000 sq ft, please call for a private estate estimate.
                                </p>
                              )}
                            </div>
                          )}

                          {/* Continue button for non-laundry */}
                          {isStep2Complete && (
                            <Button
                              onClick={() => advanceToStep(STEP_DATE)}
                              className="w-full bg-gradient-to-r from-[#185844] to-[#102F27] hover:from-[#1d6a52] hover:to-[#14392f]"
                            >
                              Continue to Date Selection
                            </Button>
                          )}
                        </>
                      )}

                      {/* Laundry items */}
                      {isLaundryService && (
                        <>
                          {/* Pick-up & Delivery */}
                          <div>
                            <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                              needsPickupDelivery ? "border-primary bg-primary/10" : "border-border hover:border-primary/60"
                            }`}>
                              <input
                                type="checkbox"
                                checked={needsPickupDelivery}
                                onChange={(e) => setNeedsPickupDelivery(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-[#7a5f12] focus:ring-primary"
                              />
                              <div className="flex-1">
                                <span className="font-medium">Pick-up & Delivery</span>
                                <span className="text-sm text-muted-foreground ml-2">(${LAUNDRY_RATES.deliveryPerMile}/mile)</span>
                              </div>
                            </label>
                            {needsPickupDelivery && (
                              <div className="mt-3 ml-7">
                                <Label htmlFor="delivery-miles" className="text-sm text-muted-foreground">
                                  Estimated round-trip miles
                                </Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <Input
                                    id="delivery-miles"
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="0"
                                    value={deliveryMiles}
                                    onChange={(e) => setDeliveryMiles(e.target.value)}
                                    className="max-w-24"
                                  />
                                  <span className="text-sm text-muted-foreground">miles</span>
                                  {parseFloat(deliveryMiles) > 0 && (
                                    <span className="text-[#7a5f12] font-medium">
                                      = ${(parseFloat(deliveryMiles) * LAUNDRY_RATES.deliveryPerMile).toFixed(2)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* By Weight */}
                          <div className="border-t pt-4">
                            <Label className="text-sm font-semibold mb-3 block">Laundry by Weight</Label>
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <Label htmlFor="regular-lbs" className="text-sm text-muted-foreground">
                                  Regular Clothes (${LAUNDRY_RATES.regularPerLb}/lb)
                                </Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <Input id="regular-lbs" type="number" min="0" step="0.5" placeholder="0" value={regularLaundryLbs} onChange={(e) => setRegularLaundryLbs(e.target.value)} className="max-w-24" />
                                  <span className="text-sm text-muted-foreground">lbs</span>
                                  {parseFloat(regularLaundryLbs) > 0 && (
                                    <span className="text-[#7a5f12] font-medium">= ${(parseFloat(regularLaundryLbs) * LAUNDRY_RATES.regularPerLb).toFixed(2)}</span>
                                  )}
                                </div>
                              </div>
                              <div>
                                <Label htmlFor="delicate-lbs" className="text-sm text-muted-foreground">
                                  Delicate Fabrics (${LAUNDRY_RATES.delicatePerLb}/lb)
                                </Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <Input id="delicate-lbs" type="number" min="0" step="0.5" placeholder="0" value={delicateLaundryLbs} onChange={(e) => setDelicateLaundryLbs(e.target.value)} className="max-w-24" />
                                  <span className="text-sm text-muted-foreground">lbs</span>
                                  {parseFloat(delicateLaundryLbs) > 0 && (
                                    <span className="text-[#7a5f12] font-medium">= ${(parseFloat(delicateLaundryLbs) * LAUNDRY_RATES.delicatePerLb).toFixed(2)}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Bedding Items */}
                          <div className="border-t pt-4">
                            <Label className="text-sm font-semibold mb-3 block">Bedding & Blankets</Label>
                            <div className="space-y-2">
                              {LAUNDRY_ITEMS.map((item) => {
                                const qty = laundryItemQuantities[item.id] || 0;
                                return (
                                  <div
                                    key={item.id}
                                    className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                                      qty > 0 ? "border-primary bg-primary/10" : "border-border"
                                    }`}
                                  >
                                    <span className="flex-1 font-medium">{item.name}</span>
                                    <span className="text-[#7a5f12] font-bold">${item.price} ea</span>
                                    <div className="flex items-center gap-2">
                                      <Button type="button" variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => updateLaundryQuantity(item.id, qty - 1)} disabled={qty <= 0}>-</Button>
                                      <span className="w-8 text-center font-medium">{qty}</span>
                                      <Button type="button" variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => updateLaundryQuantity(item.id, qty + 1)}>+</Button>
                                    </div>
                                    {qty > 0 && (
                                      <span className="text-[#7a5f12] font-bold min-w-16 text-right">${(item.price * qty).toFixed(2)}</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Laundry Total + Continue */}
                          {laundryTotal > 0 && (
                            <div className="border-t pt-4 bg-gradient-to-r from-primary/10 to-primary/5 -mx-6 -mb-6 px-6 pb-6 rounded-b-lg space-y-3">
                              <div className="flex justify-between items-center">
                                <span className="font-semibold">Laundry Total</span>
                                <span className="text-xl font-bold text-[#7a5f12]">${laundryTotal.toFixed(2)}</span>
                              </div>
                              <Button
                                onClick={() => advanceToStep(STEP_DATE)}
                                className="w-full bg-gradient-to-r from-[#185844] to-[#102F27] hover:from-[#1d6a52] hover:to-[#14392f]"
                              >
                                Continue to Date Selection
                              </Button>
                            </div>
                          )}
                        </>
                      )}
                    </CardContent>
                  )}
                </Card>
              </div>
            )}

            {/* ───── STEP 3: Choose a Date ───── */}
            <div ref={stepRefs[STEP_DATE]} className="scroll-mt-24">
              <Card className={`border-2 transition-all ${
                activeStep === STEP_DATE ? "border-primary/50 shadow-lg shadow-primary/10"
                : isStep3Complete ? "border-emerald-200"
                : !isStep2Complete ? "border-transparent opacity-40 pointer-events-none"
                : "border-transparent"
              }`}>
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => isStep2Complete && setActiveStep(STEP_DATE)}
                  disabled={!isStep2Complete}
                >
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {isStep3Complete && activeStep !== STEP_DATE ? (
                        <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                      ) : (
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${isStep2Complete ? "bg-gradient-to-br from-[#185844] to-[#102F27]" : "bg-gray-300"}`}>3</span>
                      )}
                      <Calendar className="w-5 h-5" />
                      Choose a Date
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {timesForSelectedDate.length > 0 && activeStep !== STEP_DATE && (
                        <span className="text-sm text-[#7a5f12] font-medium">{format(selectedDate, "EEE, MMM d")}</span>
                      )}
                      <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${activeStep === STEP_DATE ? "rotate-180" : ""}`} />
                    </div>
                  </CardHeader>
                </button>
                {activeStep === STEP_DATE && isStep2Complete && (
                  <CardContent className="pt-0">
                    {calendarQuery.isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Month navigation */}
                        <div className="flex items-center justify-between px-1">
                          <button
                            onClick={prevMonth}
                            disabled={!isBefore(startOfMonth(today), viewMonth)}
                            className="p-2 rounded-lg hover:bg-primary/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5 text-[#7a5f12]" />
                          </button>
                          <h3 className="font-semibold text-base">{format(viewMonth, "MMMM yyyy")}</h3>
                          <button
                            onClick={nextMonth}
                            disabled={!isBefore(viewMonth, maxMonth)}
                            className="p-2 rounded-lg hover:bg-primary/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            <ChevronRight className="w-5 h-5 text-[#7a5f12]" />
                          </button>
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                            <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">{day}</div>
                          ))}
                          {/* Empty cells for offset */}
                          {Array.from({ length: calendarDays[0]?.getDay() || 0 }).map((_, i) => (
                            <div key={`empty-${i}`} />
                          ))}
                          {calendarDays.map((day) => {
                            const dateKey = format(day, "yyyy-MM-dd");
                            const hasSlots = availabilitiesByDate.has(dateKey);
                            const isSelected = isSameDay(day, selectedDate);
                            const isToday = isSameDay(day, new Date());
                            const isPast = isBefore(day, today);

                            return (
                              <button
                                key={dateKey}
                                onClick={() => {
                                  if (hasSlots && !isPast) {
                                    setSelectedDate(day);
                                    setTimeout(() => {
                                      setActiveStep(STEP_TIME);
                                      scrollToStep(STEP_TIME);
                                    }, 300);
                                  }
                                }}
                                disabled={!hasSlots || isPast}
                                className={`
                                  relative p-2 rounded-xl text-center transition-all
                                  ${isSelected
                                    ? "bg-gradient-to-br from-[#185844] to-[#102F27] text-white shadow-lg shadow-primary/20"
                                    : hasSlots && !isPast
                                      ? "hover:bg-primary/10 hover:shadow-md border border-transparent hover:border-primary/40 cursor-pointer"
                                      : "text-muted-foreground/30 cursor-not-allowed"
                                  }
                                  ${isToday && !isSelected ? "ring-2 ring-primary/50" : ""}
                                `}
                              >
                                <div className="text-sm font-semibold">{format(day, "d")}</div>
                                {hasSlots && !isPast && !isSelected && (
                                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {availableDates.length === 0 && !calendarQuery.isLoading && (
                          <p className="text-center text-muted-foreground py-4">
                            No availability in {format(viewMonth, "MMMM")}. Try the next month.
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            </div>

            {/* ───── STEP 4: Select a Time ───── */}
            <div ref={stepRefs[STEP_TIME]} className="scroll-mt-24">
              <Card className={`border-2 transition-all ${
                activeStep === STEP_TIME ? "border-primary/50 shadow-lg shadow-primary/10"
                : isStep4Complete ? "border-emerald-200"
                : !isStep3Complete ? "border-transparent opacity-40 pointer-events-none"
                : "border-transparent"
              }`}>
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => isStep3Complete && setActiveStep(STEP_TIME)}
                  disabled={!isStep3Complete}
                >
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {isStep4Complete && activeStep !== STEP_TIME ? (
                        <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                      ) : (
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${isStep3Complete ? "bg-gradient-to-br from-[#185844] to-[#102F27]" : "bg-gray-300"}`}>4</span>
                      )}
                      <Clock className="w-5 h-5" />
                      Select a Time
                      {selectedDate && activeStep === STEP_TIME && (
                        <span className="text-sm font-normal text-muted-foreground ml-2">
                          for {format(selectedDate, "EEEE, MMMM d")}
                        </span>
                      )}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {isStep4Complete && activeStep !== STEP_TIME && selectedSlot?.startAt && (
                        <span className="text-sm text-[#7a5f12] font-medium">{new Date(selectedSlot.startAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix", hour12: true })}</span>
                      )}
                      <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${activeStep === STEP_TIME ? "rotate-180" : ""}`} />
                    </div>
                  </CardHeader>
                </button>
                {activeStep === STEP_TIME && isStep3Complete && (
                  <CardContent className="pt-0 space-y-4">
                    {/* Cleaning Frequency (recurring plans only apply to home cleaning) */}
                    {isRecurringEligible && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Cleaning Frequency</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {([
                          { value: "one-time", label: "One-Time", discount: 0 },
                          { value: "weekly", label: "Weekly", discount: 20 },
                          { value: "bi-weekly", label: "Bi-Weekly", discount: 15 },
                          { value: "monthly", label: "Monthly", discount: 10 },
                        ] as const).map((f) => (
                          <button
                            key={f.value}
                            type="button"
                            onClick={() => setFrequency(f.value)}
                            className={`py-2 px-3 rounded-xl border text-sm font-medium transition-all flex flex-col items-center gap-0.5 ${
                              frequency === f.value
                                ? "border-primary/80 bg-primary/10 text-[#185844]"
                                : "border-border bg-background text-muted-foreground hover:border-primary/60"
                            }`}
                          >
                            <span>{f.label}</span>
                            {f.discount > 0 && (
                              <span className={`text-[10px] font-semibold ${frequency === f.value ? "text-[#7a5f12]" : "text-emerald-600"}`}>
                                {f.discount}% off*
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-muted-foreground">{RECURRING_NOTE}</p>
                    </div>
                    )}

                    {timesForSelectedDate.length === 0 ? (
                      <p className="text-center text-muted-foreground py-6">
                        {dateQuery.isLoading ? "Loading times..." : "No times available for this date. Please select another date."}
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                        {timesForSelectedDate.map((slot) => {
                          const startAt = slot.startAt ? new Date(slot.startAt) : null;
                          const timeLabel = startAt
                            ? startAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix", hour12: true })
                            : "";
                          const isSelected = selectedSlot?.startAt === slot.startAt;
                          const duration = slot.appointmentSegments[0]?.durationMinutes;

                          return (
                            <button
                              key={slot.startAt}
                              onClick={() => {
                                setSelectedSlot(slot);
                                setTimeout(() => {
                                  setActiveStep(STEP_CONTACT);
                                  scrollToStep(STEP_CONTACT);
                                }, 300);
                              }}
                              className={`
                                px-3 py-3 rounded-xl text-center transition-all font-medium
                                ${isSelected
                                  ? "bg-gradient-to-br from-[#185844] to-[#102F27] text-white shadow-lg shadow-primary/20"
                                  : "border-2 border-border hover:border-primary/60 hover:bg-primary/10 hover:shadow-md"
                                }
                              `}
                            >
                              <div className="text-sm">{timeLabel}</div>
                              {duration && (
                                <div className={`text-xs mt-0.5 ${isSelected ? "text-white/80" : "text-muted-foreground"}`}>
                                  {Math.floor(duration / 60)}h {duration % 60}m
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            </div>

            {/* ───── Booking Summary (sticky on desktop, inline on mobile) ───── */}
            {isStep4Complete && (
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30">
                <CardHeader>
                  <CardTitle className="text-lg">Booking Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {selectedService && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service</span>
                      <span className="font-medium">{selectedService.title}</span>
                    </div>
                  )}
                  {selectedPricingTier && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Property Size</span>
                      <span className="font-medium">{selectedPricingTier}</span>
                    </div>
                  )}
                  {squareFootage && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Square Footage</span>
                      <span className="font-medium">
                        {squareFootage}
                        {sqftAddOn > 0 && <span className="text-[#7a5f12] ml-1">(+${sqftAddOn})</span>}
                      </span>
                    </div>
                  )}
                  {extraTiers
                    .filter((t) => (extraQuantities[t.name] || 0) > 0)
                    .map((t) => (
                      <div key={t.name} className="flex justify-between">
                        <span className="text-muted-foreground">
                          {extraQuantities[t.name]}x {t.name.replace(/^\s*\+\s*/, "")}
                        </span>
                        <span className="font-medium">+${(t.price * extraQuantities[t.name]).toFixed(2)}</span>
                      </div>
                    ))}
                  {requiresEstimate && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-xs text-amber-700">
                      Call for estate estimate
                    </div>
                  )}
                  {isLaundryService && laundryItemsTotal > 0 && (
                    <div>
                      <span className="text-muted-foreground text-xs">Items:</span>
                      <div className="mt-1 space-y-1">
                        {LAUNDRY_ITEMS.filter((i) => (laundryItemQuantities[i.id] || 0) > 0).map((item) => {
                          const qty = laundryItemQuantities[item.id] || 0;
                          return (
                            <div key={item.id} className="flex justify-between text-xs">
                              <span>{qty}x {item.name}</span>
                              <span>${(item.price * qty).toFixed(2)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {isLaundryService && laundryVariableTotal > 0 && (
                    <div className="space-y-1">
                      {parseFloat(regularLaundryLbs) > 0 && (
                        <div className="flex justify-between text-xs">
                          <span>Regular ({regularLaundryLbs} lbs)</span>
                          <span>${(parseFloat(regularLaundryLbs) * LAUNDRY_RATES.regularPerLb).toFixed(2)}</span>
                        </div>
                      )}
                      {parseFloat(delicateLaundryLbs) > 0 && (
                        <div className="flex justify-between text-xs">
                          <span>Delicate ({delicateLaundryLbs} lbs)</span>
                          <span>${(parseFloat(delicateLaundryLbs) * LAUNDRY_RATES.delicatePerLb).toFixed(2)}</span>
                        </div>
                      )}
                      {needsPickupDelivery && parseFloat(deliveryMiles) > 0 && (
                        <div className="flex justify-between text-xs">
                          <span>Delivery ({deliveryMiles} mi)</span>
                          <span>${(parseFloat(deliveryMiles) * LAUNDRY_RATES.deliveryPerMile).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {selectedSlot?.startAt && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date</span>
                        <span className="font-medium">{new Date(selectedSlot.startAt).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "America/Phoenix" })}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Time</span>
                        <span className="font-medium">{new Date(selectedSlot.startAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix", hour12: true })}</span>
                      </div>
                    </>
                  )}
                  {selectedPrice && !requiresEstimate && (
                    <>
                      <div className="border-t border-primary/30 my-2" />
                      {sqftAddOn > 0 && basePrice && (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Base Price</span>
                            <span>${basePrice.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Sq Ft Add-on</span>
                            <span>+${sqftAddOn.toFixed(2)}</span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between">
                        <span className="font-medium">1st Visit</span>
                        <span className="font-bold text-[#7a5f12]">${selectedPrice.toFixed(2)}</span>
                      </div>
                      {recurringPrice != null && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Recurring cleanings</span>
                          <span className="font-semibold text-emerald-600">{frequencyDiscount}% off*</span>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Cancellation Policy */}
            {isStep4Complete && (
              <Card className="border-emerald-200 bg-emerald-50/50">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-emerald-900">Cancellation Policy</p>
                      <p className="text-emerald-700 mt-1">
                        A card is required to hold your booking but <strong>will not be charged</strong>.
                        Cancellations within 24 hours incur a 25% fee. Same-day cancellations or no-shows incur a 50% fee.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ───── STEP 5: Your Details + Card ───── */}
            <div ref={stepRefs[STEP_CONTACT]} className="scroll-mt-24">
              <Card className={`border-2 transition-all ${
                activeStep === STEP_CONTACT ? "border-primary/50 shadow-lg shadow-primary/10"
                : !isStep5Reachable ? "border-transparent opacity-40 pointer-events-none"
                : "border-transparent"
              }`}>
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => isStep5Reachable && setActiveStep(STEP_CONTACT)}
                  disabled={!isStep5Reachable}
                >
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${isStep5Reachable ? "bg-gradient-to-br from-[#185844] to-[#102F27]" : "bg-gray-300"}`}>5</span>
                      Your Details & Payment
                    </CardTitle>
                    <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${activeStep === STEP_CONTACT ? "rotate-180" : ""}`} />
                  </CardHeader>
                </button>
                {activeStep === STEP_CONTACT && isStep5Reachable && (
                  <CardContent className="pt-0 space-y-4">

                    {/* Booking Summary confirmation */}
                    {selectedService && selectedSlot && (
                      <div className="rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 p-5 space-y-3">
                        <p className="text-sm font-bold text-[#185844] uppercase tracking-wide">Booking Summary</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Service</span>
                            <span className="font-semibold text-right">{selectedService.title}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Frequency</span>
                            <span className="font-semibold">
                              {effectiveFrequency === "one-time" ? "One-Time" : effectiveFrequency === "bi-weekly" ? "Bi-Weekly" : effectiveFrequency.charAt(0).toUpperCase() + effectiveFrequency.slice(1)}
                              {frequencyDiscount > 0 && <span className="ml-1 text-emerald-600 text-xs">({frequencyDiscount}% off*)</span>}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Date</span>
                            <span className="font-semibold">{new Date(selectedSlot.startAt!).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "America/Phoenix" })}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Time</span>
                            <span className="font-semibold">{new Date(selectedSlot.startAt!).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix", hour12: true })}</span>
                          </div>
                          {selectedPrice && !requiresEstimate && (
                            <>
                              <div className="border-t border-primary/30 pt-2 flex justify-between">
                                <span className="text-muted-foreground">1st Visit Price</span>
                                <span className="font-bold text-[#185844]">${selectedPrice.toFixed(2)}</span>
                              </div>
                              {recurringPrice != null && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Recurring Cleanings</span>
                                  <span className="font-bold text-emerald-600">{frequencyDiscount}% off*</span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        {recurringPrice != null && (
                          <p className="text-[11px] text-muted-foreground border-t border-primary/30 pt-2">
                            {RECURRING_NOTE}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="customer-name">Full Name *</Label>
                      <Input
                        id="customer-name"
                        autoComplete="name"
                        required
                        placeholder="John Smith"
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-email">Email *</Label>
                      <Input
                        id="customer-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        placeholder="john@example.com"
                        value={customerEmail}
                        onChange={(event) => setCustomerEmail(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-phone">Phone *</Label>
                      <Input
                        id="customer-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        placeholder="(602) 555-0123"
                        value={customerPhone}
                        onChange={(event) => setCustomerPhone(event.target.value)}
                      />
                    </div>

                    {/* Service Address */}
                    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
                      <p className="text-sm font-semibold text-[#185844]">Service Location *</p>
                      <div className="space-y-2">
                        <Label htmlFor="service-address">Street Address *</Label>
                        <Input
                          id="service-address"
                          placeholder="123 Main St"
                          value={serviceAddress}
                          onChange={(event) => setServiceAddress(event.target.value)}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-6 gap-2">
                        <div className="col-span-3 space-y-2">
                          <Label htmlFor="service-city">City *</Label>
                          <Input
                            id="service-city"
                            placeholder="Phoenix"
                            value={serviceCity}
                            onChange={(event) => setServiceCity(event.target.value)}
                            required
                          />
                        </div>
                        <div className="col-span-1 space-y-2">
                          <Label htmlFor="service-state">State</Label>
                          <select
                            id="service-state"
                            value={serviceState}
                            onChange={(event) => setServiceState(event.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-2 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"].map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="service-zip">ZIP Code *</Label>
                          <Input
                            id="service-zip"
                            placeholder="85001"
                            value={serviceZip}
                            onChange={(event) => setServiceZip(event.target.value)}
                            maxLength={10}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Special Requests (optional)</Label>
                      <Textarea
                        id="notes"
                        placeholder="Any special instructions or requests..."
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        rows={3}
                      />
                    </div>

                    {bookingStatus && (
                      <div
                        className={`rounded-xl border px-4 py-3 text-sm ${
                          bookingStatus.success
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-destructive/30 bg-destructive/10 text-destructive"
                        }`}
                      >
                        {bookingStatus.message}
                      </div>
                    )}

                    {/* Card on File + Confirm Button — only once every field above is filled in */}
                    {detailsMissing.length > 0 ? (
                      <div className="space-y-2">
                        <Button
                          type="button"
                          disabled
                          className="w-full bg-gradient-to-r from-[#185844] to-[#102F27]"
                          size="lg"
                          data-testid="button-confirm-locked"
                        >
                          Confirm Booking
                        </Button>
                        <p className="text-sm text-center text-[#7a5f12]" role="status" data-testid="text-details-missing">
                          Still needed: {missingText(detailsMissing)}.
                        </p>
                      </div>
                    ) : applicationId && squareLocationId ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          <span>Your card will not be charged. Held securely by Square.</span>
                        </div>
                        <PaymentForm
                          applicationId={applicationId}
                          locationId={squareLocationId}
                          cardTokenizeResponseReceived={(tokenResult) => {
                            if (tokenResult.status === "OK" && tokenResult.token) {
                              handleSubmit(tokenResult.token);
                            } else {
                              setBookingStatus({
                                success: false,
                                message: "Please enter valid card details.",
                              });
                            }
                          }}
                          createPaymentRequest={() => ({
                            countryCode: "US",
                            currencyCode: "USD",
                            total: { amount: "0.00", label: "Card on File" },
                          })}
                        >
                          <CreditCard
                            buttonProps={{
                              isLoading: isSubmitting,
                              css: {
                                backgroundColor: "#a855f7",
                                fontSize: "16px",
                                fontWeight: "600",
                                padding: "12px",
                                "&:hover": {
                                  backgroundColor: "#9333ea",
                                },
                              },
                            }}
                            style={{
                              input: {
                                fontSize: "16px",
                              },
                            }}
                          >
                            {isSubmitting ? "Booking..." : "Confirm Booking"}
                          </CreditCard>
                        </PaymentForm>
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleSubmit()}
                        disabled={
                          isSubmitting ||
                          !selectedServiceId ||
                          !selectedSlot
                        }
                        className="w-full bg-gradient-to-r from-[#185844] to-[#102F27] hover:from-[#1d6a52] hover:to-[#14392f]"
                        size="lg"
                      >
                        {isSubmitting ? "Booking..." : "Confirm Booking"}
                      </Button>
                    )}
                  </CardContent>
                )}
              </Card>
            </div>
          </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
