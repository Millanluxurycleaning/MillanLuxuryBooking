import { cityPages, cityPagePath } from "@shared/cityPages";

// Slowly scrolling strip of the cities we serve (each name links to its city page)
export function CitiesMarquee() {
  const items = [...cityPages, ...cityPages];
  return (
    <div className="bg-[#0b221c] border-y border-primary/20 py-4 overflow-hidden" aria-label="Areas we serve">
      <div className="cities-marquee flex w-max items-center gap-10 text-[11px] font-medium uppercase tracking-[0.32em] text-[#F2EBDD]/75">
        {items.map((c, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <a href={cityPagePath(c.slug)} className="hover:text-primary" tabIndex={i >= cityPages.length ? -1 : 0}>
              {c.city}
            </a>
            <span className="text-primary" aria-hidden="true">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}
