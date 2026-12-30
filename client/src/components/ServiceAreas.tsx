import { serviceAreas, additionalServiceAreas } from "@shared/locations";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { Link } from "wouter";
import { cityPages, cityPagePath } from "@shared/cityPages";

export function ServiceAreas() {
  return (
    <section className="py-14 md:py-16 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold mb-3 text-foreground">
            Serving the Phoenix Valley
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Premium luxury cleaning services across Arizona's most desirable communities
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
          {serviceAreas.map((area) => {
            const page = cityPages.find((c) => c.city === area.city);
            const card = (
            <Card key={area.city} className="hover-elevate h-full" data-testid={`card-location-${area.city.toLowerCase()}`}>
              <CardContent className="p-2.5 md:pt-6 md:p-6">
                <div className="flex items-center md:items-start gap-1.5 md:gap-3">
                  <MapPin className="h-3.5 w-3.5 md:h-5 md:w-5 text-primary flex-shrink-0 md:mt-0.5" />
                  <div>
                    <h3 className="font-serif font-semibold text-[13px] leading-tight md:text-base text-foreground">
                      {area.city}
                    </h3>
                    <p className="hidden md:block text-sm text-muted-foreground mt-1">
                      {page ? `House cleaning in ${area.city} →` : area.state}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            );
            return page ? (
              <Link key={area.city} href={cityPagePath(page.slug)} className="block">
                {card}
              </Link>
            ) : (
              card
            );
          })}
        </div>

        <div className="mt-6 md:mt-12 text-center">
          <p className="text-xs md:text-base text-muted-foreground leading-relaxed">
            Also serving:{" "}
            {additionalServiceAreas.map((city, i) => {
              const page = cityPages.find((c) => c.city === city);
              return (
                <span key={city}>
                  {i > 0 && ", "}
                  {page ? (
                    <Link href={cityPagePath(page.slug)} className="text-[#7a5f12] dark:text-primary underline underline-offset-4 hover:opacity-80">
                      {city}
                    </Link>
                  ) : (
                    city
                  )}
                </span>
              );
            })}
            , and surrounding communities
          </p>
        </div>
      </div>
    </section>
  );
}
