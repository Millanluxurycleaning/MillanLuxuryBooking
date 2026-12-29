import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Phone, MessageCircle, Mail, X } from "lucide-react";

export function FloatingContact() {
  const [open, setOpen] = useState(false);
  // Only show after scrolling a little, so it never covers the buttons at the top of the page
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [location] = useLocation();
  // The Pricing page has Book Now links all the way down and a call button in the top bar,
  // so the floating button would only get in the way there
  if (location === "/service-checklist") return null;
  if (!visible && !open) return null;

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex flex-col gap-2 animate-in slide-in-from-bottom-2 fade-in duration-200">
          {/* Call */}
          <a
            href="tel:6234321660"
            className="flex items-center gap-3 bg-card border border-border rounded-2xl shadow-lg px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50 hover:shadow-xl transition-all group"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <Phone className="w-4 h-4" />
            </span>
            <div className="leading-none">
              <p className="text-xs text-muted-foreground mb-0.5">Call us</p>
              <p className="font-semibold">(623) 432-1660</p>
            </div>
          </a>

          {/* Text / SMS */}
          <a
            href="sms:6234321660"
            className="flex items-center gap-3 bg-card border border-border rounded-2xl shadow-lg px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50 hover:shadow-xl transition-all group"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <MessageCircle className="w-4 h-4" />
            </span>
            <div className="leading-none">
              <p className="text-xs text-muted-foreground mb-0.5">Text us</p>
              <p className="font-semibold">(623) 432-1660</p>
            </div>
          </a>

          {/* Email */}
          <a
            href="mailto:info@millanluxurycleaning.com"
            className="flex items-center gap-3 bg-card border border-border rounded-2xl shadow-lg px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50 hover:shadow-xl transition-all group"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-full bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
              <Mail className="w-4 h-4" />
            </span>
            <div className="leading-none">
              <p className="text-xs text-muted-foreground mb-0.5">Email us</p>
              <p className="font-semibold">info@millanluxurycleaning.com</p>
            </div>
          </a>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close contact menu" : "Open contact menu"}
        className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full shadow-2xl text-[#D6AB29] border border-[#D6AB29]/60 transition-all hover:scale-105 active:scale-95"
        style={{ background: "linear-gradient(135deg, #185844, #102F27)" }}
      >
        {open ? <X className="w-5 h-5 md:w-6 md:h-6" /> : <Phone className="w-5 h-5 md:w-6 md:h-6" />}
      </button>

      {/* Pulse ring when closed */}
      {!open && (
        <span className="absolute bottom-0 right-0 w-12 h-12 md:w-14 md:h-14 rounded-full animate-ping opacity-20 pointer-events-none"
          style={{ background: "#185844" }}
        />
      )}
    </div>
  );
}
