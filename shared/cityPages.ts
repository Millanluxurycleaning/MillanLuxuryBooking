// City landing pages (/cleaning/<slug>) for local search.
// Each city has its own wording on purpose: search engines ignore pages that only swap the city name.

export interface CityPage {
  slug: string;
  city: string;
  /** Short line under the main heading */
  tagline: string;
  /** Opening paragraph */
  intro: string;
  /** What's different about cleaning homes in this city */
  localNote: string;
  neighborhoods: string[];
  /** Nearby cities to link to */
  nearby: string[];
  /** Optional extra section after the services (heading, paragraph, optional button) */
  feature?: { heading: string; body: string; cta?: { label: string; href: string } };
  /** Optional extra section right after the intro */
  afterIntro?: { heading: string; body: string };
  /** Optional custom SEO title (without the " | Millan Luxury Cleaning" suffix) and description */
  seoTitle?: string;
  seoDescription?: string;
  /** Optional custom text for the 4 service cards */
  serviceText?: { deep?: string; recurring?: string; move?: string; airbnb?: string };
  /** Optional custom FAQ (replaces the standard one) */
  faqs?: { q: string; a: string }[];
}

export const cityPages: CityPage[] = [
  {
    slug: "phoenix",
    city: "Phoenix",
    tagline: "Luxury house cleaning and maid service across Phoenix, from Arcadia to Desert Ridge.",
    intro:
      "Phoenix is home to some of the Valley's most beautiful residences, from mid-century ranch homes in Arcadia to modern builds in Desert Ridge. Millan Luxury Cleaning brings a detailed, white-glove standard to every Phoenix home we care for, whether you need a one-time deep cleaning, a recurring weekly or bi-weekly maid service, or a move-out clean before the keys change hands.",
    localNote:
      "Phoenix homes face fine desert dust, hard water, and long, sunny days that highlight every streak. We work top to bottom, polish glass and fixtures until they are spot-free, and pay special attention to vents, ledges, and baseboards where dust settles between visits.",
    neighborhoods: ["Arcadia", "Biltmore", "Ahwatukee", "Desert Ridge", "North Central", "Moon Valley", "Encanto-Palmcroft", "Camelback East"],
    nearby: ["scottsdale", "tempe", "glendale"],
  },
  {
    slug: "scottsdale",
    city: "Scottsdale",
    tagline: "White-glove home cleaning for Scottsdale estates, condos, and vacation homes.",
    intro:
      "Scottsdale homes are designed to impress, with natural stone, custom cabinetry, and indoor-outdoor living. Our Scottsdale house cleaning service is built for that level of detail: careful, stone-safe methods, polished finishes, and a discreet team that treats your home with respect.",
    localNote:
      "Many Scottsdale homeowners split their year between the desert and somewhere cooler. We prepare seasonal homes before you arrive, reset them after you leave, and offer recurring cleaning plans so your home is always ready, even when you are away.",
    neighborhoods: ["Old Town", "McCormick Ranch", "Gainey Ranch", "DC Ranch", "Silverleaf", "Troon", "Grayhawk", "North Scottsdale"],
    nearby: ["phoenix", "tempe", "mesa"],
  },
  {
    slug: "chandler",
    city: "Chandler",
    tagline: "Reliable, detailed house cleaning for Chandler families and busy professionals.",
    intro:
      "Chandler families juggle work, school, and weekend activities, and the last thing anyone wants is to spend Saturday cleaning. Millan Luxury Cleaning offers recurring house cleaning in Chandler on a weekly, bi-weekly, or monthly schedule, starting with a thorough deep cleaning so your home begins at the right standard.",
    localNote:
      "Chandler homes often have open floor plans, large kitchens, and lots of tile and glass. We focus on the high-traffic areas families use most, from kitchen islands to bathroom vanities, and leave floors spotless from edge to edge.",
    neighborhoods: ["Ocotillo", "Fulton Ranch", "Downtown Chandler", "Chandler Heights", "Layton Lakes", "Clemente Ranch"],
    nearby: ["gilbert", "tempe", "mesa"],
  },
  {
    slug: "mesa",
    city: "Mesa",
    tagline: "Deep cleaning, recurring maid service, and move-out cleaning throughout Mesa.",
    intro:
      "From the foothills of Las Sendas to newer communities like Eastmark, Mesa offers a wide range of homes, and each one deserves a careful, consistent clean. Our Mesa cleaning team handles everything from first-time deep cleanings to move-in and move-out cleanings for homeowners, landlords, and real estate professionals.",
    localNote:
      "Mesa's newer neighborhoods often mean new-construction dust that lingers in cabinets, window tracks, and vents. Our move-in cleaning clears it out before your furniture arrives, so your new home feels truly fresh from day one.",
    neighborhoods: ["Las Sendas", "Red Mountain Ranch", "Eastmark", "Dobson Ranch", "Mountain Bridge", "Downtown Mesa"],
    nearby: ["gilbert", "chandler", "tempe"],
  },
  {
    slug: "gilbert",
    city: "Gilbert",
    tagline: "Premium recurring house cleaning for Gilbert homes, done right every visit.",
    intro:
      "Gilbert is known for welcoming, family-friendly neighborhoods, and a clean home is a big part of that feeling. Millan Luxury Cleaning provides house cleaning in Gilbert with the same team-level care on every visit, so your home stays guest-ready week after week.",
    localNote:
      "With pets, kids, and busy schedules, Gilbert homes need a cleaning plan that keeps up. Our recurring service handles dusting, kitchens, bathrooms, and floors on your schedule, with optional add-ons like pet hair removal and our Green Luxury Upgrade for gentler products.",
    neighborhoods: ["Agritopia", "Power Ranch", "Val Vista Lakes", "Seville", "Morrison Ranch", "Heritage District"],
    nearby: ["chandler", "mesa", "queen-creek"],
  },
  {
    slug: "tempe",
    city: "Tempe",
    tagline: "House cleaning, apartment deep cleaning, and move-out cleaning in Tempe.",
    intro:
      "Tempe blends lakeside living, historic neighborhoods, and modern apartments and condos. Whether you own a home in South Tempe or rent near Tempe Town Lake, Millan Luxury Cleaning offers apartment and house deep cleaning, recurring maid service, and move-out cleaning to help you get your deposit back.",
    localNote:
      "Tempe sees a lot of moves each year. Our move-in and move-out cleaning covers the inside of cabinets, drawers, and appliances, wall spot-cleaning, and every floor, so landlords, tenants, and sellers can hand over a home that is ready for inspection.",
    neighborhoods: ["South Tempe", "Downtown Tempe", "Tempe Town Lake", "The Lakes", "Kiwanis Park", "Warner Ranch"],
    nearby: ["phoenix", "chandler", "mesa"],
  },
  {
    slug: "glendale",
    city: "Glendale",
    tagline: "Trusted house cleaning and deep cleaning services in Glendale, AZ.",
    intro:
      "Glendale homeowners in Arrowhead Ranch, Westgate, and the historic Catlin Court district trust Millan Luxury Cleaning for a detailed, dependable clean. We offer deep cleaning for first visits and one-time resets, recurring home cleaning plans, and move-in and move-out cleaning.",
    localNote:
      "West Valley homes see plenty of dust from monsoon season. After a storm, a deep cleaning that reaches vents, window tracks, ceiling fans, and baseboards brings your home back to fresh and comfortable.",
    neighborhoods: ["Arrowhead Ranch", "Westgate", "Catlin Court", "Bellair", "Sierra Verde"],
    nearby: ["surprise", "peoria", "phoenix", "goodyear"],
  },
  {
    slug: "peoria",
    city: "Peoria",
    tagline: "Luxury home cleaning for Peoria, from Vistancia to Westbrook Village.",
    intro:
      "Peoria offers some of the West Valley's most scenic living, from homes near Lake Pleasant to the golf course communities of Vistancia and Westbrook Village. Millan Luxury Cleaning brings premium house cleaning to Peoria with deep cleaning, recurring maid service, and move-out cleaning.",
    localNote:
      "Many Peoria residents are retirees, snowbirds, and second-home owners. We prepare homes before seasonal arrivals, keep them fresh with recurring visits, and work quietly and respectfully around your routine.",
    neighborhoods: ["Vistancia", "Westbrook Village", "Fletcher Heights", "Lake Pleasant", "Terramar"],
    nearby: ["surprise", "glendale", "goodyear", "phoenix"],
    feature: {
      heading: "Move-Out Cleaning in Peoria for Renters, Sellers & Landlords",
      body: "Moving out of a home in Vistancia, Fletcher Heights or near Lake Pleasant? Our Peoria move-out cleaning is built to pass a landlord walkthrough or a buyer\u2019s final walk. We clean inside every cabinet and drawer, inside the oven, refrigerator, microwave and dishwasher, wipe baseboards, interior doors and switch plates, deep-sanitize bathrooms (tile, grout, fixtures and mirrors), and finish with floors in every room.",
      cta: { label: "Get a move-out quote: (623) 432-1660", href: "/book?serviceId=11" },
    },
  },
  {
    slug: "goodyear",
    city: "Goodyear",
    tagline: "Detailed house cleaning and move-in cleaning for Goodyear's growing communities.",
    intro:
      "Goodyear is one of the fastest-growing cities in the Valley, with beautiful new communities like Estrella and Palm Valley. Millan Luxury Cleaning offers house cleaning in Goodyear for new homeowners and longtime residents alike, from move-in cleaning to recurring weekly and bi-weekly service.",
    localNote:
      "New construction in Goodyear often comes with leftover builder dust. Our move-in cleaning gets inside every cabinet, closet, and drawer, wipes down every surface, and leaves your new home ready to live in.",
    neighborhoods: ["Estrella", "Palm Valley", "PebbleCreek", "Canyon Trails", "Centerra"],
    nearby: ["glendale", "peoria", "phoenix"],
  },
  {
    slug: "queen-creek",
    city: "Queen Creek",
    tagline: "Premium house cleaning for Queen Creek homes, from Hastings Farms to Encanterra.",
    intro:
      "Queen Creek combines a relaxed, small-town feel with spacious, beautiful homes. Millan Luxury Cleaning serves Queen Creek with luxury house cleaning, including deep cleaning for larger homes, recurring maid service, and move-in cleaning for new construction.",
    localNote:
      "Queen Creek homes are often larger, with more bedrooms, bathrooms, and living space. Our pricing is based on your home's size, and our deep cleaning takes the time to give every room the same careful attention.",
    neighborhoods: ["Hastings Farms", "Harvest Queen Creek", "Queen Creek Station", "Encanterra", "Spur Cross"],
    nearby: ["gilbert", "mesa", "chandler"],
  },
];

// Surprise is added at the end so the homepage city boxes keep their order
cityPages.push({
  slug: "surprise",
  city: "Surprise",
  seoTitle: "House Cleaning in Surprise, AZ | Deep & Recurring Maid Service",
  seoDescription:
    "Premium house cleaning in Surprise, AZ: recurring maid service, deep cleaning, move-out & seasonal home prep for Sun City Grand, Marley Park & more. Call (623) 432-1660.",
  tagline: "Detail-focused home cleaning for Surprise, from Sun City Grand to Marley Park.",
  intro:
    "Surprise has grown into one of the West Valley\u2019s most sought-after places to live, from the active-adult community of Sun City Grand to family neighborhoods like Marley Park, Surprise Farms and Asante. Millan Luxury Cleaning brings detail-focused house cleaning to Surprise homeowners: recurring weekly or biweekly service, top-to-bottom deep cleans, and move-in/move-out cleaning.",
  localNote:
    "Many Surprise residents are retirees, snowbirds and busy families. We keep homes consistently clean with recurring visits, prepare them before seasonal arrivals, and work quietly and respectfully around your routine.",
  afterIntro: {
    heading: "Seasonal Home Prep for Snowbirds",
    body: "Many Surprise homes sit empty for the summer. Before you arrive in the fall, we clear the dust, wipe down every surface, clean inside the refrigerator, refresh bathrooms and make the house ready to live in on day one. When you leave in spring, we do a close-out clean so the home stays fresh while you\u2019re away.",
  },
  serviceText: {
    deep: "A detailed, top-to-bottom clean for homes, condos and casitas. Every new client starts here.",
    airbnb: "Consistent, guest-ready turnovers for seasonal and short-term rentals, with laundry available.",
  },
  neighborhoods: ["Sun City Grand", "Marley Park", "Surprise Farms", "Asante", "Sierra Monta\u00f1a", "Rancho Gabriela"],
  nearby: ["peoria", "glendale", "goodyear"],
  faqs: [
    { q: "Do you clean homes in Sun City Grand?", a: "Yes. We clean throughout Sun City Grand and the rest of Surprise." },
    {
      q: "Can you clean before I arrive for the season?",
      a: "Yes. Book a seasonal arrival clean and give us access instructions, and the house will be ready when you get there.",
    },
    {
      q: "Do you offer recurring cleaning discounts?",
      a: "Yes. Weekly, bi-weekly and monthly service is discounted after your first deep cleaning.",
    },
    {
      q: "How do I get a price for my home?",
      a: "Call or text (623) 432-1660 or book online. Pricing depends on your home\u2019s size and the type of cleaning.",
    },
  ],
});

// More Valley cities from the Google Business Profile service area
cityPages.push(
  {
    slug: "paradise-valley",
    city: "Paradise Valley",
    seoTitle: "Luxury House Cleaning in Paradise Valley, AZ | High-End Maid Service",
    seoDescription:
      "High-end, white-glove house cleaning in Paradise Valley, AZ: estate cleaning, deep cleaning, recurring maid service and seasonal home care. Bonded & insured. Call (623) 432-1660.",
    tagline: "White-glove estate cleaning for Paradise Valley's finest homes.",
    intro:
      "Paradise Valley homes are some of the most beautiful in Arizona, with natural stone, custom millwork, large windows and resort-style outdoor living. Millan Luxury Cleaning offers high-end house cleaning in Paradise Valley built for that level of finish: stone-safe products, polished fixtures, and a discreet, bonded and insured team that respects your privacy.",
    localNote:
      "Larger estates need a plan, not a rushed visit. We start with a Luxury Deep Reset, then keep your home guest-ready with our VIP Signature or recurring service, including inside the refrigerator and cabinets, interior windows and a final walkthrough every time.",
    neighborhoods: ["Mummy Mountain", "Camelback Country Club Estates", "Clearwater Hills", "Cheney Estates", "Hidden Valley", "Finisterre"],
    nearby: ["scottsdale", "phoenix", "fountain-hills"],
  },
  {
    slug: "fountain-hills",
    city: "Fountain Hills",
    seoTitle: "House Cleaning in Fountain Hills, AZ | Luxury Maid Service & Deep Cleaning",
    tagline: "Luxury home cleaning for Fountain Hills, from FireRock to Eagle Mountain.",
    intro:
      "Fountain Hills homes sit high above the Valley with big windows, mountain views and plenty of natural light, which means every streak and speck of dust shows. Millan Luxury Cleaning brings luxury house cleaning to Fountain Hills with deep cleaning, recurring maid service and seasonal home care for full-time and part-time residents.",
    localNote:
      "Many Fountain Hills homeowners spend summers away. We prepare your home before you return, do a close-out clean when you leave, and can keep it fresh with monthly visits while you're gone.",
    neighborhoods: ["FireRock Country Club", "Eagle Mountain", "CopperWynd", "SunRidge Canyon", "Crestview", "Avenue of the Fountains"],
    nearby: ["scottsdale", "paradise-valley", "mesa"],
  },
  {
    slug: "avondale",
    city: "Avondale",
    tagline: "Dependable house cleaning and move-out cleaning across Avondale.",
    intro:
      "Avondale has grown into a busy West Valley city with lakeside homes in Garden Lakes, newer communities along the Gila River and plenty of rentals. Millan Luxury Cleaning offers house cleaning in Avondale for homeowners, renters and landlords: deep cleaning, recurring weekly or bi-weekly maid service, apartment cleaning and move-in/move-out cleaning.",
    localNote:
      "Avondale's open desert around the city brings in fine dust, especially during monsoon season. Our deep cleaning reaches ceiling fans, vents, window tracks and baseboards, and our eco-friendly, pet-safe products keep your home fresh without harsh smells.",
    neighborhoods: ["Garden Lakes", "Coldwater Springs", "Rancho Santa Fe", "Crystal Gardens", "Historic Avondale"],
    nearby: ["goodyear", "tolleson", "litchfield-park"],
  },
  {
    slug: "buckeye",
    city: "Buckeye",
    tagline: "Move-in, deep and recurring house cleaning for Buckeye's newest communities.",
    intro:
      "Buckeye is one of the fastest-growing cities in the country, with new homes going up in Verrado, Sundance, Tartesso and Festival Ranch. Millan Luxury Cleaning helps Buckeye families settle in with move-in cleaning for new construction, deep cleaning, and recurring weekly or bi-weekly house cleaning.",
    localNote:
      "New builds leave drywall dust in cabinets, drawers, vents and window tracks. Our move-in cleaning clears it all out so your new Buckeye home is ready the day your furniture arrives.",
    neighborhoods: ["Verrado", "Sundance", "Tartesso", "Festival Ranch", "Westpark", "Sun City Festival"],
    nearby: ["goodyear", "avondale", "litchfield-park"],
  },
  {
    slug: "litchfield-park",
    city: "Litchfield Park",
    tagline: "Premium house cleaning for Litchfield Park's classic and newer homes.",
    intro:
      "Litchfield Park mixes tree-lined historic streets near The Wigwam with newer, family-friendly neighborhoods. Millan Luxury Cleaning offers premium house cleaning in Litchfield Park, from a first-time Luxury Deep Reset to recurring maid service that keeps your home consistently clean.",
    localNote:
      "Older homes have more trim, doors and built-ins, and newer homes have lots of tile and glass. Either way, we detail baseboards, door frames, switch plates and fixtures, and finish with our signature scent and a final walkthrough.",
    neighborhoods: ["Historic Litchfield Park", "Litchfield Greens", "Wigwam Creek", "Dreaming Summit", "Corte Sierra"],
    nearby: ["goodyear", "avondale", "glendale"],
  },
  {
    slug: "tolleson",
    city: "Tolleson",
    tagline: "Affordable luxury house cleaning and move-out cleaning in Tolleson.",
    intro:
      "Tolleson is a close-knit West Valley city where many families work long hours. Millan Luxury Cleaning offers house cleaning in Tolleson so you can spend weekends with family instead of scrubbing: deep cleaning for first visits, recurring bi-weekly or monthly service, and move-in/move-out cleaning for renters and landlords.",
    localNote:
      "With busy roads and open lots nearby, dust builds up fast. Regular recurring visits keep floors, kitchens and bathrooms under control, and every new client starts with a deep clean so the home begins at the right standard.",
    neighborhoods: ["Downtown Tolleson", "Tolleson Union area", "Westview area", "99th Avenue corridor"],
    nearby: ["avondale", "phoenix", "glendale"],
  },
  {
    slug: "el-mirage",
    city: "El Mirage",
    tagline: "Reliable house cleaning and deep cleaning in El Mirage, AZ.",
    intro:
      "El Mirage is a growing West Valley city between Surprise and Sun City, with family homes, retirement communities and rentals. Millan Luxury Cleaning offers house cleaning in El Mirage, including deep cleaning, recurring maid service, and move-in/move-out cleaning for tenants, landlords and sellers.",
    localNote:
      "We work with busy families and retirees alike. Choose a weekly, bi-weekly or monthly plan, and we'll keep kitchens, bathrooms and floors clean on your schedule, with eco-friendly, pet-safe products.",
    neighborhoods: ["Rancho El Mirage", "Pueblo El Mirage", "Original Townsite", "El Mirage Road corridor"],
    nearby: ["surprise", "sun-city", "glendale"],
  },
  {
    slug: "sun-city",
    city: "Sun City",
    tagline: "Gentle, detailed home cleaning for Sun City residents and snowbirds.",
    intro:
      "Sun City was one of the first active-adult communities in the country, and many residents want a cleaning team they can trust in their home. Millan Luxury Cleaning offers house cleaning in Sun City with a bonded and insured team: recurring maid service, deep cleaning, and seasonal arrival and close-out cleans for snowbirds.",
    localNote:
      "We work quietly and respectfully around your routine, move carefully around keepsakes, and can handle the tasks that are harder to reach, like ceiling fans, high shelves, blinds and inside the refrigerator.",
    neighborhoods: ["Lakeview", "Sun Bowl area", "Bell Recreation Center area", "Lakes Club area", "Union Hills area"],
    nearby: ["surprise", "el-mirage", "peoria"],
  },
);

export const cityPageBySlug = Object.fromEntries(cityPages.map((c) => [c.slug, c])) as Record<string, CityPage>;

export const cityPagePath = (slug: string) => `/cleaning/${slug}`;

export const cityPageTitle = (c: CityPage) =>
  c.seoTitle ?? cityPageTitleFor(c.city);

const cityPageTitleFor = (city: string) => `House Cleaning & Maid Service in ${city}, AZ | Deep Cleaning & Move-Out`;

export const cityPageDescription = (c: CityPage) =>
  c.seoDescription ??
  `Luxury house cleaning in ${c.city}, AZ: deep cleaning, recurring maid service, apartment, move-in/move-out and Airbnb cleaning. Bonded & insured, free estimates. Serving ${c.neighborhoods
    .slice(0, 3)
    .join(", ")} and more. Call (623) 432-1660.`;
