import { Card } from "@/components/ui/card";
import { useAssets } from "@/hooks/useAssets";
import { optimizedImage, optimizedSrcSet, fallbackToOriginal } from "@/lib/image";

const fallbackBackground = "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/static/light-botanical-bg.png";
const fallbackPortrait = "https://gwzcdrue1bdrchlh.public.blob.vercel-storage.com/static/owner-photo.jpg";

export function About() {
  const { data: assets = {} } = useAssets();
  const background = assets?.aboutBackground?.url ?? fallbackBackground;
  const portrait = assets?.aboutPortrait?.url ?? fallbackPortrait;

  return (
    <section
      id="about"
      className="relative py-12 md:py-24 overflow-hidden bg-card"
    >
      
      <div className="relative z-10 container mx-auto px-6 md:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Section Title */}
          <h2 className="font-serif text-2xl md:text-5xl font-semibold text-center mb-2 md:mb-4">
            Meet the Owner
          </h2>
          <p className="text-sm md:text-xl text-center text-muted-foreground mb-6 md:mb-12 italic">
            A clean space should feel intentional, elevated, and cared for.
          </p>
          
          {/* Content Card with Owner Photo */}
          <Card className="p-4 md:p-12 shadow-lg">
            <div className="grid grid-cols-[110px_1fr] md:grid-cols-2 gap-4 md:gap-12 items-center">
              {/* Photo */}
              <div className="flex justify-center md:justify-start">
                <div className="w-full max-w-sm rounded-lg overflow-hidden shadow-md aspect-[3/4] md:aspect-auto">
                  <img
                    src={optimizedImage(portrait, 640, 80)}
                    srcSet={optimizedSrcSet(portrait, [256, 384, 640, 828], 80)}
                    sizes="(min-width: 768px) 40vw, 110px"
                    loading="lazy"
                    decoding="async"
                    onError={fallbackToOriginal(portrait)}
                    alt="Ivan Millan, Founder of Millan Luxury Cleaning"
                    className="w-full h-full md:h-auto object-cover"
                    data-testid="img-owner-photo"
                  />
                </div>
              </div>

              {/* Text Content */}
              <div className="space-y-2 md:space-y-4 italic text-foreground">
                <p className="text-sm md:text-lg leading-relaxed">
                  Millan Luxury Cleaning Co. was founded with one simple belief:
                  a clean space should feel intentional, elevated, and cared for.
                </p>

                <p className="hidden md:block text-base md:text-lg leading-relaxed">
                  What began as a passion for creating calm, pristine environments evolved into a
                  full-service cleaning company built on trust, quality, and attention to detail.
                </p>

                <p className="hidden md:block text-base md:text-lg leading-relaxed">
                  Every service is completed with care and pride, as if it were our own home —
                  because luxury lives in the details.
                </p>

                <p className="text-[#7a5f12] dark:text-primary font-semibold text-sm md:text-lg">
                  — Ivan Millan, Founder
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
