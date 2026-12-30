import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, Phone, CalendarCheck, ChevronDown } from "lucide-react";
import { servicePages } from "@shared/servicePages";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAssets } from "@/hooks/useAssets";
import { useAnnouncement } from "@/contexts/AnnouncementContext";
import { optimizedImage, optimizedSrcSet, fallbackToOriginal } from "@/lib/image";

const fallbackLogo =
  "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/static/IMG_5919%20-%20Millan%20Luxury%20Cleaning%20(1).png";

export function Navigation() {
  const { data: assets = {} } = useAssets();
  const [scrolledDown, setIsScrolled] = useState(false);
  const [location] = useLocation();
  // Only pages with a dark photo/background at the top get the see-through bar with white text.
  // Light pages (Services, Book, Blog, Cart...) always get the solid bar so the menu stays readable.
  const hasDarkTop =
    location === "/partners" ||
    location === "/memberships" ||
    location === "/service-checklist" ||
    location.startsWith("/cleaning/");
  const isScrolled = scrolledDown || !hasDarkTop;
  const logo = assets?.logo?.url ?? fallbackLogo;
  // Show the small "Book" button on phones only after the page's own Book Now button is out of view
  const [showNavBook, setShowNavBook] = useState(true);
  useEffect(() => {
    const target = document.querySelector('[data-testid="button-book-hero"]');
    if (!target) {
      setShowNavBook(location !== "/book");
      return;
    }
    const io = new IntersectionObserver(([entry]) => setShowNavBook(!entry.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(target);
    return () => io.disconnect();
  }, [location]);
  const { isVisible: isBannerVisible } = useAnnouncement();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/services", label: "Services" },
    { href: "/service-checklist", label: "Pricing & Packages", short: "Pricing" },
    { href: "/service-areas", label: "Service Areas", short: "Areas" },
    { href: "/reviews", label: "Reviews" },
    { href: "/about", label: "About", wideOnly: true },
    { href: "/contact", label: "Contact", wideOnly: true },
  ];

  return (
    <nav
      // Offset with `top` (not a transform) and keep the bar on its own layer so iPhone Safari
      // doesn't hide it when the page bounces at the very bottom
      style={{ top: isBannerVisible ? 40 : 0, WebkitBackfaceVisibility: "hidden", transform: "translate3d(0,0,0)" }}
      className={`fixed left-0 right-0 z-50 transition-[top,background-color,box-shadow,border-color] duration-300 ${
        isScrolled
          ? "bg-card/95 backdrop-blur-md shadow-[0_6px_24px_-12px_rgba(16,47,39,0.25)] border-b border-primary/25"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 md:px-8">
        <div className="flex items-center justify-between gap-4 xl:gap-8 h-16 md:h-20">
          {/* Logo */}
          <a
            href="/"
            className="shrink-0 transition-opacity hover:opacity-80"
            data-testid="link-logo"
          >
            <img
              src={optimizedImage(logo, 256, 85)}
              onError={fallbackToOriginal(logo)}
              alt="Millan Luxury Cleaning Logo"
              className="h-14 w-auto object-contain md:h-16"
            />
          </a>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-4 xl:gap-6 2xl:gap-7">
            {navLinks.map((link) => {
              const isServices = link.href === "/services";
              const active =
                location === link.href ||
                location.startsWith(`${link.href}/`) ||
                (isServices && (location === "/service-areas" || servicePages.some((sp) => sp.path === location)));
              const anchor = (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative py-2 text-[11.5px] xl:text-[12px] 2xl:text-[12.5px] font-medium uppercase tracking-[0.12em] xl:tracking-[0.16em] 2xl:tracking-[0.18em] whitespace-nowrap transition-colors ${
                    isScrolled ? "text-foreground hover:text-[#7a5f12] dark:hover:text-primary" : "text-white hover:text-primary"
                  } ${active ? (isScrolled ? "text-[#7a5f12] dark:text-primary" : "text-primary") : ""}`}
                  data-testid={`link-nav-${link.label.toLowerCase()}`}
                >
                  {"short" in link && link.short ? (
                    <>
                      <span className="2xl:hidden">{link.short}</span>
                      <span className="hidden 2xl:inline">{link.label}</span>
                    </>
                  ) : (
                    link.label
                  )}
                  {isServices && <ChevronDown className="inline-block w-3 h-3 ml-1 -mt-0.5 opacity-70" aria-hidden="true" />}
                  {/* thin gold underline that grows on hover */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -bottom-0.5 h-px -translate-x-1/2 bg-primary transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </a>
              );
              // About and Contact stay in the footer and phone menu; on laptop-size screens they're
              // left out of the top bar so the phone number has room
              if (!isServices)
                return (
                  <span key={link.href} className={"wideOnly" in link && link.wideOnly ? "hidden min-[1600px]:inline" : undefined}>
                    {anchor}
                  </span>
                );
              // Services dropdown: opens on hover or keyboard focus
              return (
                <div key={link.href} className="relative group/menu">
                  {anchor}
                  <div className="invisible opacity-0 translate-y-1 group-hover/menu:visible group-hover/menu:opacity-100 group-hover/menu:translate-y-0 group-focus-within/menu:visible group-focus-within/menu:opacity-100 group-focus-within/menu:translate-y-0 transition-all duration-200 absolute left-1/2 -translate-x-1/2 top-full pt-4 z-50">
                    <div className="w-72 rounded-2xl border border-primary/30 border-t-2 border-t-primary bg-card shadow-[0_18px_40px_-12px_rgba(16,47,39,0.35)] p-2">
                      {servicePages.map((sp) => (
                        <a
                          key={sp.path}
                          href={sp.path}
                          className={`block rounded-xl px-4 py-3 transition-colors hover:bg-primary/10 ${location === sp.path ? "bg-primary/10" : ""}`}
                          data-testid={`link-nav-service-${sp.key}`}
                        >
                          <span className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground">{sp.navLabel}</span>
                          <span className="block text-xs text-muted-foreground mt-0.5 normal-case tracking-normal">{sp.tagline}</span>
                        </a>
                      ))}
                      <a
                        href="/service-areas"
                        className={`mt-1 block rounded-xl border-t border-border px-4 py-3 transition-colors hover:bg-primary/10 ${location === "/service-areas" ? "bg-primary/10" : ""}`}
                        data-testid="link-nav-service-areas-dropdown"
                      >
                        <span className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground">Service Areas</span>
                        <span className="block text-xs text-muted-foreground mt-0.5 normal-case tracking-normal">19 cities across Phoenix &amp; the Valley</span>
                      </a>
                      <a
                        href="/services"
                        className="block rounded-xl px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#7a5f12] dark:text-primary hover:bg-primary/10"
                      >
                        All services →
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Phones and tablets: My Bookings shortcut (calendar icon) */}
            <a
              href="/account"
              className={`lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary transition-colors ${
                location.startsWith("/account") ? "bg-primary text-primary-foreground" : isScrolled ? "text-foreground" : "text-white"
              }`}
              aria-label="My Bookings"
              title="My Bookings"
              data-testid="link-nav-account-mobile"
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            </a>
            {/* Tap-to-call button for phones and tablets (desktop shows the number below) */}
            <a
              href="tel:6234321660"
              className={`lg:hidden inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition-all ${showNavBook ? `border border-primary ${isScrolled ? "text-foreground" : "text-white"}` : "bg-primary text-primary-foreground shadow-md"}`}
              aria-label="Call Millan Luxury Cleaning at (623) 432-1660"
              data-testid="link-nav-call-mobile"
            >
              <Phone className="w-4 h-4" />
              <span className={showNavBook ? "hidden" : "sm:hidden"}>Call</span>
              <span className="hidden sm:inline">(623) 432-1660</span>
            </a>
            {/* Phones: once the big "Book Now" at the top scrolls away, a small one appears here */}
            <a
              href="/book"
              className={`lg:hidden inline-flex items-center rounded-full border border-primary px-3 py-2 text-sm font-semibold transition-all duration-300 ${
                showNavBook ? "opacity-100 scale-100 bg-primary text-primary-foreground" : "pointer-events-none opacity-0 scale-90 w-0 px-0 border-0 overflow-hidden"
              }`}
              aria-hidden={!showNavBook}
              tabIndex={showNavBook ? 0 : -1}
              data-testid="link-nav-book-mobile"
            >
              Book
            </a>

            {/* Desktop: My Bookings · phone | Book Now */}
            <div className="hidden lg:flex items-center gap-3 xl:gap-5">
              <a
                href="/account"
                className={`inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors ${
                  isScrolled ? "text-foreground hover:text-[#7a5f12] dark:hover:text-primary" : "text-white hover:text-primary"
                } ${location.startsWith("/account") ? (isScrolled ? "text-[#7a5f12] dark:text-primary" : "text-primary") : ""}`}
                data-testid="link-nav-account"
                title="My Bookings"
              >
                <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                <span>My Bookings</span>
              </a>
              <span aria-hidden="true" className={`h-6 w-px ${isScrolled ? "bg-primary/40" : "bg-white/30"}`} />
              <a
                href="tel:6234321660"
                className={`inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isScrolled ? "text-foreground hover:text-[#7a5f12] dark:hover:text-primary" : "text-white hover:text-primary"
                }`}
                aria-label="Call Millan Luxury Cleaning at (623) 432-1660"
                title="(623) 432-1660"
              >
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${isScrolled ? "border-primary/60" : "border-white/40"}`}>
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>(623) 432-1660</span>
              </a>
              <a
                href="/get-a-quote"
                className={`inline-flex items-center rounded-full border px-4 xl:px-5 py-2.5 text-[11.5px] xl:text-[12px] font-semibold uppercase tracking-[0.12em] xl:tracking-[0.16em] whitespace-nowrap transition-colors ${
                  isScrolled ? "border-primary text-foreground hover:bg-primary/10" : "border-white/60 text-white hover:border-primary"
                }`}
                data-testid="link-nav-quote"
              >
                Get a Quote
              </a>
              <a
                href="/book"
                className="inline-flex items-center rounded-full bg-primary px-5 xl:px-6 py-2.5 text-[11.5px] xl:text-[12px] font-semibold uppercase tracking-[0.12em] xl:tracking-[0.18em] text-primary-foreground shadow-[0_6px_18px_-6px_rgba(214,171,41,0.7)] transition-all hover:brightness-105 hover:shadow-[0_8px_22px_-6px_rgba(214,171,41,0.85)] whitespace-nowrap"
                data-testid="button-book-nav"
              >
                Book Now
              </a>
            </div>

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild className="lg:hidden">
                <Button 
                  variant="ghost" 
                  size="icon"
                  className={isScrolled ? "text-foreground" : "text-white"}
                  data-testid="button-menu-toggle"
                >
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="forest-luxe z-[70] w-[86%] max-w-[340px] border-l border-primary/30 p-0 text-[#F2EBDD] [&>button]:text-[#F2EBDD] [&>button]:opacity-80 [&>button]:top-6 [&>button]:right-5"
              >
                <div className="flex h-full flex-col overflow-y-auto px-7 pt-10 pb-8">
                  {/* Name + gold divider */}
                  <div className="text-center">
                    <p className="font-serif text-3xl font-semibold tracking-[0.14em] leading-none">MILLAN</p>
                    <p className="mt-2 text-[10px] font-medium tracking-[0.45em] pl-[0.45em] text-primary">LUXURY CLEANING</p>
                    <div className="mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
                      <span className="h-px w-12 bg-gradient-to-r from-transparent to-primary" />
                      <span className="h-1.5 w-1.5 rotate-45 bg-primary" />
                      <span className="h-px w-12 bg-gradient-to-l from-transparent to-primary" />
                    </div>
                  </div>

                  {/* Links */}
                  <nav className="mt-7 flex flex-col" aria-label="Menu">
                    {[{ href: "/account", label: "My Bookings" }, ...navLinks, { href: "/get-a-quote", label: "Get a Quote" }].map((link) => {
                      const active = location === link.href || location.startsWith(`${link.href}/`);
                      return (
                        <div key={link.href}>
                        <a
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={`group flex items-center justify-between border-b border-primary/20 py-4 text-[13px] font-medium uppercase tracking-[0.2em] transition-colors ${
                            active ? "text-primary" : "text-[#F2EBDD] hover:text-primary"
                          }`}
                          data-testid={link.href === "/account" ? "link-mobile-account" : `link-mobile-${link.label.toLowerCase()}`}
                        >
                          <span className="flex items-center gap-2.5">
                            {link.href === "/account" && <CalendarCheck className="w-4 h-4 text-primary" aria-hidden="true" />}
                            {link.label}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`text-primary transition-transform group-hover:translate-x-0.5 ${active ? "opacity-100" : "opacity-50"}`}
                          >
                            ›
                          </span>
                        </a>
                        {link.href === "/services" && (
                          <ul className="border-b border-primary/20 py-2 pl-4">
                            {servicePages.map((sp) => (
                              <li key={sp.path}>
                                <a
                                  href={sp.path}
                                  className={`block py-2 text-[13px] tracking-[0.06em] transition-colors ${
                                    location === sp.path ? "text-primary" : "text-[#F2EBDD]/80 hover:text-primary"
                                  }`}
                                  data-testid={`link-mobile-service-${sp.key}`}
                                >
                                  {sp.navLabel}
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                        </div>
                      );
                    })}
                  </nav>

                  {/* Actions */}
                  <div className="mt-auto pt-8 space-y-3">
                    <a
                      href="/book"
                      className="flex w-full items-center justify-center rounded-full bg-primary py-3.5 text-[13px] font-semibold uppercase tracking-[0.2em] text-primary-foreground shadow-[0_8px_22px_-8px_rgba(214,171,41,0.8)]"
                      data-testid="button-book-mobile"
                    >
                      Book Now
                    </a>
                    <a
                      href="tel:6234321660"
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-primary/60 py-3 text-sm font-medium text-[#F2EBDD] transition-colors hover:bg-white/5"
                    >
                      <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                      (623) 432-1660
                    </a>
                    <p className="pt-3 text-center text-[11px] tracking-[0.15em] uppercase text-[#F2EBDD]/55">
                      Serving Phoenix &amp; the Valley
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
