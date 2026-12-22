// Serve photos through Vercel's image optimizer so phones download a small,
// modern-format copy (WebP/AVIF) at the size it is actually shown, instead of
// the original multi-megabyte camera file. The original URL stays the source,
// so uploads through the admin keep working exactly as before.

// Must match "images.sizes" in vercel.json.
export const IMAGE_SIZES = [64, 128, 256, 384, 640, 828, 1080, 1200, 1920] as const;

const REMOTE_HOST = /\.public\.blob\.vercel-storage\.com$/;

function isOptimizable(url: string): boolean {
  if (!url || url.startsWith("data:") || url.startsWith("blob:")) return false;
  if (/\.svg(\?|$)/i.test(url)) return false;
  if (url.startsWith("/") && !url.startsWith("//")) return !url.startsWith("/_vercel/");
  try {
    return REMOTE_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

// The optimizer only exists on Vercel, not in local `vite dev`.
const enabled = !import.meta.env.DEV;

export function optimizedImage(url: string | null | undefined, width: number, quality = 75): string {
  if (!url) return url ?? "";
  if (!enabled || !isOptimizable(url)) return url;
  const w = IMAGE_SIZES.find((s) => s >= width) ?? IMAGE_SIZES[IMAGE_SIZES.length - 1];
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${w}&q=${quality}`;
}

export function optimizedSrcSet(url: string | null | undefined, widths: number[], quality = 75): string | undefined {
  if (!url || !enabled || !isOptimizable(url)) return undefined;
  return widths.map((w) => `${optimizedImage(url, w, quality)} ${w}w`).join(", ");
}

// If the optimizer ever fails, fall back to the original file.
export function fallbackToOriginal(original: string | null | undefined) {
  return (e: { currentTarget: HTMLImageElement }) => {
    const img = e.currentTarget;
    if (!original || img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.removeAttribute("srcset");
    img.src = original;
  };
}
