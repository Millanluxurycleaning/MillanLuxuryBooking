import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, Phone, CalendarCheck } from "lucide-react";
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
    { href: "/service-checklist", label: "Pricing & Packages" },
    { href: "/reviews", label: "Reviews" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <nav
      // Offset with `top` (not a transform) and keep the bar on its own layer so iPhone Safari
      // doesn't hide it when the page bounces at the very bottom
      style={{ top: isBannerVisible ? 40 : 0, WebkitBackfaceVisibility: "hidden", transform: "translate3d(0,0,0)" }}
      className={`fixed left-0 right-0 z-50 transition-[top,background-color,box-shadow,border-color] duration-300 ${
        isScrolled
          ? "bg-card/95 shadow-md border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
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
          <div className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover-elevate px-3 py-2 rounded-md ${
                  isScrolled ? "text-foreground" : "text-white"
                }`}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </a>
            ))}
          </div>
          
          <div className="flex items-center gap-3">
            {/* Tap-to-call button for phones and tablets (desktop shows the number below) */}
            <a
              href="tel:6234321660"
              className={`lg:hidden inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition-all ${showNavBook ? "border border-primary text-foreground" : "bg-primary text-primary-foreground shadow-md"}`}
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

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href="/account"
                className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary ${
                  isScrolled ? "text-foreground" : "text-white"
                }`}
                data-testid="link-nav-account"
              >
                <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                My Bookings
              </a>
              <a
                href="tel:6234321660"
                className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary ${
                  isScrolled ? "text-foreground" : "text-white"
                }`}
                aria-label="Call us"
              >
                <Phone className="w-4 h-4" />
                (623) 432-1660
              </a>
              <Button
                asChild
                variant="default"
                size="default"
                data-testid="button-book-nav"
              >
                <a href="/book">Book Now</a>
              </Button>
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
              <SheetContent side="right" className="w-[300px]">
                <div className="flex flex-col gap-6 mt-8">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className="text-lg font-medium text-foreground hover-elevate px-4 py-2 rounded-md transition-colors"
                      data-testid={`link-mobile-${link.label.toLowerCase()}`}
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href="/account"
                    className="flex items-center gap-2 text-lg font-medium text-foreground hover-elevate px-4 py-2 rounded-md transition-colors"
                    data-testid="link-mobile-account"
                  >
                    <CalendarCheck className="w-5 h-5 text-primary" aria-hidden="true" />
                    My Bookings
                  </a>
                  <Button
                    asChild
                    variant="default"
                    className="w-full mt-4"
                    data-testid="button-book-mobile"
                  >
                    <a href="/book">Book Now</a>
                  </Button>
                  <a
                    href="tel:6234321660"
                    className="flex items-center justify-center gap-2 w-full rounded-md border border-border py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    (623) 432-1660
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
