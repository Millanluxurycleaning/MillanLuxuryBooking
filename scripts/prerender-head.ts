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
 * Run after `vite build`.
 */
import fs from "fs";
import path from "path";
import { BASE_URL, SITE_NAME, indexablePages, type SeoPage } from "../shared/seoPages";
import { cityPages, cityPagePath } from "../shared/cityPages";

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
<li><a href="/service-checklist">Luxury Deep Reset (deep cleaning)</a>: a detailed top-to-bottom clean for houses, apartments and condos. Every new client starts here.</li>
<li><a href="/home-cleaning">Essential Maintenance (recurring maid service)</a>: weekly and bi-weekly house cleaning for homes already in good shape.</li>
<li><a href="/service-checklist">Millan VIP Signature Cleaning</a>: our white-glove service, with inside the fridge, up to 6 cabinets, interior windows and a free add-on every month.</li>
<li><a href="/first-time-cleaning">Luxury Move-In / Move-Out Reset</a>: inside cabinets, closets and appliances for tenants, landlords, buyers and sellers.</li>
<li><a href="/services">Airbnb and vacation rental cleaning</a>: guest-ready turnovers with laundry available.</li>
<li>Add-ons: inside oven, inside refrigerator, inside cabinets, interior windows, blinds and baseboards, pet hair removal.</li>
</ul>`;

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
<li>Deep cleaning in ${esc(city.city)}</li>
<li>Recurring house cleaning and maid service in ${esc(city.city)} (weekly, bi-weekly, monthly)</li>
<li>Apartment and condo cleaning in ${esc(city.city)}</li>
<li>Move-in / move-out cleaning in ${esc(city.city)}</li>
<li>Airbnb and vacation rental cleaning in ${esc(city.city)}</li>
</ul>
${city.feature ? `<h2>${esc(city.feature.heading)}</h2><p>${esc(city.feature.body)}</p>` : ""}
<h2>${esc(city.city)} Neighborhoods We Serve</h2>
<p>${city.neighborhoods.map(esc).join(", ")}</p>
${cityLinks}`);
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
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyFor(page)}</div>`);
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
