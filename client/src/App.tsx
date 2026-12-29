import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { FloatingContact } from "@/components/FloatingContact";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/contexts/CartContext";
import { AnnouncementProvider } from "@/contexts/AnnouncementContext";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { WelcomePopup } from "@/components/WelcomePopup";
import Home from "@/pages/home";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { Analytics } from "@/components/Analytics";
import BlogIndex from "@/pages/blog";
import BlogPost from "@/pages/blog/PostDetail";
import Fragrances from "@/pages/fragrances";
import ServicesPage from "@/pages/services";
import HomeCleaningPage from "@/pages/home-cleaning";
import FirstTimeCleaningPage from "@/pages/first-time-cleaning";
import CityPage from "@/pages/city";
import MembershipsPage from "@/pages/memberships";
import ServiceChecklistPage from "@/pages/service-checklist";
import CartPage from "@/pages/cart";
import CheckoutPage from "@/pages/checkout";
import CheckoutSuccess from "@/pages/checkout-success";
import BookingPage from "@/pages/book";
import PartnersPage from "@/pages/partners";
import { AboutPage, ReviewsPage, GalleryPage, FaqPage, ContactPage } from "@/pages/section-pages";
import PartnerLogin from "@/pages/partner/login";
import PartnerDashboard from "@/pages/partner/dashboard";
import AccountPage from "@/pages/account";
import { DeepCleaningPage, MoveCleaningPage, RecurringCleaningPage, AirbnbCleaningPage } from "@/pages/service-landing";
import ServiceAreasPage from "@/pages/service-areas";
import GetAQuotePage from "@/pages/get-a-quote";

// Main router component (also used by entry-server.tsx to pre-render page text at build time)
export function Router() {
  return (
    <Switch>
      <Route path="/" component={Home}/>
      <Route path="/blog" component={BlogIndex}/>
      <Route path="/blog/:slug" component={BlogPost}/>
      <Route path="/services" component={ServicesPage}/>
      <Route path="/home-cleaning" component={HomeCleaningPage}/>
      <Route path="/first-time-cleaning" component={FirstTimeCleaningPage}/>
      <Route path="/cleaning/:city" component={CityPage}/>
      <Route path="/memberships" component={MembershipsPage}/>
      <Route path="/service-checklist" component={ServiceChecklistPage}/>
      <Route path="/fragrances" component={Fragrances}/>
      <Route path="/cart" component={CartPage}/>
      <Route path="/checkout" component={CheckoutPage}/>
      <Route path="/checkout/success" component={CheckoutSuccess}/>
      <Route path="/book" component={BookingPage}/>
      <Route path="/partners" component={PartnersPage}/>
      <Route path="/about" component={AboutPage}/>
      <Route path="/reviews" component={ReviewsPage}/>
      <Route path="/gallery" component={GalleryPage}/>
      <Route path="/faq" component={FaqPage}/>
      <Route path="/contact" component={ContactPage}/>
      <Route path="/deep-cleaning" component={DeepCleaningPage}/>
      <Route path="/move-in-move-out-cleaning" component={MoveCleaningPage}/>
      <Route path="/recurring-cleaning" component={RecurringCleaningPage}/>
      <Route path="/airbnb-cleaning" component={AirbnbCleaningPage}/>
      <Route path="/service-areas" component={ServiceAreasPage}/>
      <Route path="/get-a-quote" component={GetAQuotePage}/>
      <Route path="/account" component={AccountPage}/>
      <Route path="/partner/login" component={PartnerLogin}/>
      <Route path="/partner/dashboard" component={PartnerDashboard}/>
      <Route path="/admin" component={Admin}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <AnnouncementProvider>
            <TooltipProvider>
              <AppErrorBoundary>
                <Toaster />
                <Analytics />
                <AnnouncementBanner />
                <WelcomePopup />
                <FloatingContact />
                <Router />
              </AppErrorBoundary>
            </TooltipProvider>
          </AnnouncementProvider>
        </CartProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
