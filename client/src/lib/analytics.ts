// Small helper for Google Analytics events. Safe to call anywhere: if Analytics
// isn't loaded (ad blockers, local dev), it quietly does nothing.

type Params = Record<string, string | number | boolean | undefined>;

export function trackEvent(name: string, params: Params = {}) {
  try {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag !== "function") return;
    gtag("event", name, { page_path: window.location.pathname, ...params });
  } catch {
    /* never break the page for analytics */
  }
}

/** Tracks taps on phone links and "Book" buttons anywhere on the site. */
export function installClickTracking() {
  if (typeof document === "undefined") return () => {};
  const onClick = (e: MouseEvent) => {
    const link = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link) return;
    const href = link.getAttribute("href") || "";
    const label = (link.textContent || link.getAttribute("aria-label") || "").trim().slice(0, 60);
    if (href.startsWith("tel:")) {
      trackEvent("phone_call_click", { link_text: label });
    } else if (href === "/book" || href.startsWith("/book?") || href.startsWith("/book#")) {
      trackEvent("book_now_click", { link_text: label });
    }
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
