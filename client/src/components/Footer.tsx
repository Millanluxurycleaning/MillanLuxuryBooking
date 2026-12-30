import { SiFacebook, SiGoogle, SiInstagram, SiYelp } from "react-icons/si";
import { servicePages } from "@shared/servicePages";
import { cityPages, cityPagePath } from "@shared/cityPages";

const linkClass = "text-muted-foreground hover:text-primary transition-colors text-sm";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const googleBusinessUrl = "https://www.google.com/maps/search/?api=1&query=Millan%20Luxury%20Cleaning%20Phoenix%20AZ";
  const facebookUrl = "https://www.facebook.com/people/Millan-Luxury-Cleaning/61586829342720/";

  return (
    <footer className="bg-card border-t border-border py-12">
      <div className="container mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-8">
          {/* About Column */}
          <div>
            <h3 className="font-serif text-xl font-semibold mb-4">Millan Luxury Cleaning</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              High-end home cleaning services in Phoenix, AZ. We deliver precision, care, 
              and a dedication to creating peaceful, luxurious spaces.
            </p>
          </div>

          {/* Services Column */}
          <div>
            <h3 className="font-serif text-xl font-semibold mb-4">Services</h3>
            <ul className="space-y-2">
              {servicePages.map((sp) => (
                <li key={sp.path}>
                  <a href={sp.path} className={linkClass} data-testid={`link-footer-service-${sp.key}`}>
                    {sp.h1}
                  </a>
                </li>
              ))}
              <li>
                <a href="/get-a-quote" className={linkClass} data-testid="link-footer-quote">
                  Get a Free Quote
                </a>
              </li>
              <li>
                <a href="/service-areas" className={linkClass} data-testid="link-footer-areas">
                  Service Areas
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="font-serif text-xl font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a 
                  href="/about" 
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-about"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-services"
                >
                  Our Services
                </a>
              </li>
              <li>
                <a
                  href="/memberships"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-memberships"
                >
                  Memberships
                </a>
              </li>
              <li>
                <a
                  href="/service-checklist"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-checklist"
                >
                  Service Checklist
                </a>
              </li>
              <li>
                <a
                  href="/gallery"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-gallery"
                >
                  Gallery
                </a>
              </li>
              <li>
                <a
                  href="/reviews"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-testimonials"
                >
                  Testimonials
                </a>
              </li>
              <li>
                <a
                  href="/partners"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-partners"
                >
                  Partners
                </a>
              </li>
              <li>
                <a href="/blog" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Blog
                </a>
              </li>
              <li>
                <a href="/faq" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  FAQ
                </a>
              </li>
              <li>
                <a href="/account" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  My Bookings
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  data-testid="link-footer-contact"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div>
            <h3 className="font-serif text-xl font-semibold mb-4">Connect With Us</h3>
            <div className="space-y-3 mb-6">
              <p className="text-muted-foreground text-sm">
                <a href="tel:6234321660" className="hover:text-primary transition-colors">
                  (623) 432-1660
                </a>
              </p>
              <p className="text-muted-foreground text-sm">
                <a 
                  href="mailto:info@millanluxurycleaning.com" 
                  className="hover:text-primary transition-colors break-all"
                >
                  info@millanluxurycleaning.com
                </a>
              </p>
              <p className="text-muted-foreground text-sm">
                Serving Phoenix &amp; the Valley, AZ
              </p>
            </div>

            {/* Social Icons */}
            <div className="flex gap-4">
              <a
                href={googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Google Business Profile"
                data-testid="link-social-google"
              >
                <SiGoogle className="w-5 h-5" />
              </a>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Facebook"
                data-testid="link-social-facebook"
              >
                <SiFacebook className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/millanluxurycleaning/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Instagram"
                data-testid="link-social-instagram"
              >
                <SiInstagram className="w-5 h-5" />
              </a>
              <a
                href="https://www.yelp.com/biz/millan-luxury-cleaning-phoenix"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Yelp"
                data-testid="link-social-yelp"
              >
                <SiYelp className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        {/* Service areas */}
        <div className="border-t border-border pt-6 pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#7a5f12] dark:text-primary font-semibold mb-3">
            <a href="/service-areas" className="hover:underline underline-offset-4">Service areas</a>
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {cityPages.map((c) => (
              <li key={c.slug}>
                <a href={cityPagePath(c.slug)} className="text-muted-foreground hover:text-primary transition-colors text-xs">
                  {c.city}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">
              © {currentYear} Millan Luxury Cleaning. All rights reserved.
            </p>
            <a 
              href="https://giddyupp.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors text-sm"
              data-testid="link-built-by-giddyupp"
            >
              Built by GiddyUpp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
