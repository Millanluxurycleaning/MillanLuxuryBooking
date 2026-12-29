/**
 * Build step: write per-route HTML files with the correct <title>, meta
 * description, canonical and Open Graph tags baked in, so search engines and
 * social previews get the right metadata before any JavaScript runs.
 *
 * Output (in dist/public):
 *   index.html               -> homepage (canonical "/")
 *   services/index.html, book/index.html, ... -> one per page in shared/seoPages
 *   app.html                 -> generic SPA shell (no canonical) for dynamic routes
 *   404.html                 -> SPA shell with noindex; Vercel serves it with HTTP 404
 *
 * Page text: each page is rendered with the real React components (dist/ssr/entry-server.js,
 * built from client/src/entry-server.tsx), so the HTML Google reads first is the same page
 * visitors see. The browser then reuses that HTML (hydration) instead of drawing it twice.
 * If a page can't be rendered here, it falls back to the simple text below.
 *
 * Run after `vite build` and the SSR build (vite.ssr.config.ts).
 */
import fs from "fs";
import { pathToFileURL } from "url";
import path from "path";
import { BASE_URL, SITE_NAME, indexablePages, type SeoPage } from "../shared/seoPages";
import { cityPages, cityPagePath } from "../shared/cityPages";
import { servicePages } from "../shared/servicePages";

const outDir = path.resolve(process.cwd(), "dist/public");
const shellPath = path.join(outDir, "index.html");
const shell = fs.readFileSync(shellPath, "utf8");

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function setMeta(html: string, attr: "name" | "property", key: string, value: string) {
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" data-rh="true" />`;
  const re = new RegExp(`<meta ${attr}="${key}"[^>]*>`);
  return re.test(html) ? html.replace(re, tag) : html.replace("</title>", `</title>\n    ${tag}`);
}

// ---- Static page text ----
// The site is a React app, so without this the HTML Google downloads has an empty <div id="root">.
// We write the page's real text into #root; React replaces it as soon as the app loads.
const TRUST = "Bonded &amp; insured · Eco-friendly, pet-safe products · 100% satisfaction guarantee · Free estimates";
const PHONE = `<a href="tel:+16234321660">(623) 432-1660</a>`;

const servicesList = `<h2>Our House Cleaning Services</h2>
<ul>
<li><a href="/deep-cleaning">Deep cleaning (Luxury Deep Reset)</a>: a detailed top-to-bottom clean for houses, apartments and condos. Every new client starts here.</li>
<li><a href="/recurring-cleaning">Weekly, bi-weekly and monthly cleaning</a>: recurring maid service with a recurring discount after your first deep cleaning.</li>
<li><a href="/move-in-move-out-cleaning">Move-in / move-out cleaning</a>: inside cabinets, closets and appliances for tenants, landlords, buyers and sellers.</li>
<li><a href="/airbnb-cleaning">Airbnb and vacation rental cleaning</a>: guest-ready turnovers with laundry available.</li>
<li><a href="/service-checklist">Millan VIP Signature Cleaning</a>: our white-glove service, with inside the fridge, up to 6 cabinets, interior windows and a free add-on every month.</li>
<li>Add-ons: inside oven, inside refrigerator, inside cabinets, interior windows, blinds and baseboards, pet hair removal.</li>
</ul>
<p><a href="/get-a-quote">Get a free quote</a> · <a href="/service-areas">See all service areas</a></p>`;

const cityLinks = `<h2>Areas We Serve</h2>
<p>House cleaning and maid service across the Phoenix Valley:</p>
<ul>${cityPages
  .map((c) => `<li><a href="${cityPagePath(c.slug)}">House cleaning in ${esc(c.city)}, AZ</a></li>`)
  .join("")}</ul>`;

const wrap = (inner: string) =>
  `<div data-prerender="true" style="max-width:960px;margin:0 auto;padding:120px 20px 48px;font-family:Georgia,serif;line-height:1.6;color:#1d1d1b">${inner}
<p><a href="/book">Book your cleaning online</a> or call ${PHONE}.</p></div>`;

function bodyFor(page: SeoPage): string {
  const city = cityPages.find((c) => cityPagePath(c.slug) === page.path);
  if (city) {
    return wrap(`<h1>Luxury House Cleaning &amp; Maid Service in ${esc(city.city)}, AZ</h1>
<p>${esc(city.tagline)}</p>
<p>${TRUST}</p>
<h2>Your ${esc(city.city)} Cleaning Service</h2>
<p>${esc(city.intro)}</p>
<p>${esc(city.localNote)}</p>
${city.afterIntro ? `<h2>${esc(city.afterIntro.heading)}</h2><p>${esc(city.afterIntro.body)}</p>` : ""}
<h2>Cleaning Services in ${esc(city.city)}</h2>
<ul>
<li><a href="/deep-cleaning">Deep cleaning in ${esc(city.city)}</a></li>
<li><a href="/recurring-cleaning">Recurring house cleaning and maid service in ${esc(city.city)} (weekly, bi-weekly, monthly)</a></li>
<li>Apartment and condo cleaning in ${esc(city.city)}</li>
<li><a href="/move-in-move-out-cleaning">Move-in / move-out cleaning in ${esc(city.city)}</a></li>
<li><a href="/airbnb-cleaning">Airbnb and vacation rental cleaning in ${esc(city.city)}</a></li>
</ul>
${city.feature ? `<h2>${esc(city.feature.heading)}</h2><p>${esc(city.feature.body)}</p>` : ""}
<h2>${esc(city.city)} Neighborhoods We Serve</h2>
<p>${city.neighborhoods.map(esc).join(", ")}</p>
${cityLinks}`);
  }
  const service = servicePages.find((sp) => sp.path === page.path);
  if (service) {
    return wrap(`<h1>${esc(service.h1)}</h1>
<p>${esc(service.tagline)}</p>
<p>${esc(service.pricing)}</p>
<ul>${service.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
${service.intro.map((t) => `<p>${esc(t)}</p>`).join("\n")}
${service.options ? `<ul>${service.options.map((o) => `<li><strong>${esc(o.name)}</strong>: ${esc(o.text)}</li>`).join("")}</ul>` : ""}
${service.sections.map((sec) => `<h2>${esc(sec.heading)}</h2>${sec.body.map((b) => `<p>${esc(b)}</p>`).join("")}`).join("\n")}
<p><a href="${service.bookHref}">${esc(service.bookLabel)}</a> · <a href="/get-a-quote">Get a free quote</a></p>
<h2>${esc(service.navLabel)} FAQ</h2>
${service.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n")}
<h2>${esc(service.cityLinkLabel)} across the Valley</h2>
<ul>${cityPages.map((c) => `<li><a href="${cityPagePath(c.slug)}">${esc(service.cityLinkLabel)} in ${esc(c.city)}, AZ</a></li>`).join("")}</ul>
<h2>Other cleaning services</h2>
<ul>${servicePages.filter((o) => o.key !== service.key).map((o) => `<li><a href="${o.path}">${esc(o.h1)}</a></li>`).join("")}</ul>`);
  }
  if (page.path === "/service-areas") {
    return wrap(`<h1>House Cleaning Service Areas</h1>
<p>Luxury house cleaning in 19 cities across Phoenix and the Valley. Choose your city to see local services and neighborhoods.</p>
<p>${TRUST}</p>
<h2>Cities we serve</h2>
<ul>${cityPages.map((c) => `<li><a href="${cityPagePath(c.slug)}">House cleaning in ${esc(c.city)}, AZ</a>: ${c.neighborhoods.slice(0, 4).map(esc).join(", ")}</li>`).join("")}</ul>
<h2>Services in every city</h2>
<ul>${servicePages.map((o) => `<li><a href="${o.path}">${esc(o.h1)}</a>: ${esc(o.tagline)}</li>`).join("")}</ul>`);
  }
  if (page.path === "/get-a-quote") {
    return wrap(`<h1>Get a Free Cleaning Quote</h1>
<p>Tell us a little about your home and we'll send you a personalized quote. Or call or text ${PHONE}.</p>
<p>${TRUST}</p>
${servicesList}`);
  }
  if (page.path === "/") {
    return wrap(`<h1>Luxury House Cleaning &amp; Maid Service in Phoenix, Scottsdale, Paradise Valley &amp; the Valley</h1>
<p>Millan Luxury Cleaning delivers high-end house cleaning and maid service across the Phoenix Valley, with a dedication to precision and care.</p>
<p>${TRUST}</p>
${servicesList}
${cityLinks}`);
  }
  return wrap(`<h1>${esc(page.title)}</h1>
<p>${esc(page.description)}</p>
<p>${TRUST}</p>
${servicesList}
${cityLinks}`);
}

// ---- Real page HTML (same components visitors see) ----
type SsrRender = (url: string, data?: Record<string, unknown>) => { html: string; state: unknown };
let ssrRender: SsrRender | null = null;
let ssrData: Record<string, unknown> = {};

// Content the pages show (packages, reviews, gallery, FAQs...) comes from the site's API.
// Load it once from the live site so the pre-rendered pages include it.
const API_BASE = (process.env.PRERENDER_API_BASE || process.env.SITE_URL || BASE_URL).replace(/\/$/, "");
const API_KEYS = [
  "/api/assets",
  "/api/services",
  "/api/testimonials",
  "/api/gallery",
  "/api/faqs",
  "/api/announcements/active",
  "/api/posts",
  "/api/products",
];

async function loadApiData() {
  const out: Record<string, unknown> = {};
  await Promise.all(
    API_KEYS.map(async (key) => {
      try {
        const res = await fetch(`${API_BASE}${key}`, { signal: AbortSignal.timeout(10000) });
        if (!res.ok || !(res.headers.get("content-type") || "").includes("json")) throw new Error(`HTTP ${res.status}`);
        out[key] = await res.json();
      } catch (error) {
        console.warn(`[prerender-head] Couldn't load ${key} (${(error as Error).message}); that section is left out of the static HTML`);
      }
    }),
  );
  return out;
}

async function loadSsr() {
  const entry = path.resolve(process.cwd(), "dist/ssr/entry-server.js");
  if (!fs.existsSync(entry)) {
    console.warn("[prerender-head] dist/ssr/entry-server.js not found; using simple page text");
    return;
  }
  // The app reads browser storage in a few places; give the renderer an empty in-memory copy.
  const memoryStorage = () => {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
      setItem: (k: string, v: string) => void m.set(k, String(v)),
      removeItem: (k: string) => void m.delete(k),
      clear: () => m.clear(),
      key: (i: number) => [...m.keys()][i] ?? null,
      get length() {
        return m.size;
      },
    };
  };
  const g = globalThis as Record<string, unknown>;
  g.localStorage ??= memoryStorage();
  g.sessionStorage ??= memoryStorage();
  // Silence React's server-render warnings (harmless here) so build logs stay readable.
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && /^Warning: /.test(args[0])) return;
    origError(...args);
  };
  try {
    const mod = await import(pathToFileURL(entry).href);
    ssrRender = mod.render as SsrRender;
    ssrData = await loadApiData();
  } catch (error) {
    console.warn("[prerender-head] Couldn't load the page renderer; using simple page text", error);
  }
}

const safeJson = (v: unknown) =>
  JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

function rootFor(page: SeoPage): string {
  if (ssrRender) {
    try {
      const { html, state } = ssrRender(page.path, ssrData);
      return `<div id="root" data-ssr="1" data-path="${esc(page.path)}">${html}</div>\n    <script>window.__RQ_STATE__=${safeJson(state)}</script>`;
    } catch (error) {
      console.warn(`[prerender-head] ${page.path}: couldn't render the page (${(error as Error).message}); using simple text`);
    }
  }
  return `<div id="root">${bodyFor(page)}</div>`;
}

function renderPage(page: SeoPage) {
  const fullTitle = `${page.title} | ${SITE_NAME}`;
  const url = `${BASE_URL}${page.path}`;
  let html = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(fullTitle)}</title>`);
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "name", "robots", "index, follow");
  html = setMeta(html, "property", "og:title", fullTitle);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "name", "twitter:title", fullTitle);
  html = setMeta(html, "name", "twitter:description", page.description);
  html = html.replace(
    "</title>",
    `</title>\n    <link rel="canonical" href="${url}" data-rh="true" />`,
  );
  html = html.replace('<div id="root"></div>', rootFor(page));
  return html;
}

// 1. Generic shells first (from the untouched build output)
fs.writeFileSync(path.join(outDir, "app.html"), shell);
fs.writeFileSync(
  path.join(outDir, "404.html"),
  setMeta(shell, "name", "robots", "noindex, follow").replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>Page Not Found | ${SITE_NAME}</title>`,
  ),
);

// 2. One file per indexable page
await loadSsr();
for (const page of indexablePages) {
  if (page.hidden) continue;
  const file =
    page.path === "/"
      ? shellPath
      : path.join(outDir, page.path.replace(/^\//, ""), "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, renderPage(page));
  console.log(`[prerender-head] ${page.path} -> ${path.relative(outDir, file)}`);
}
