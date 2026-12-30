import { StrictMode, useEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { hydrate } from "@tanstack/react-query";
import App from "./App";
import { queryClient } from "./lib/queryClient";
import "./index.css";

// Supabase client is initialized in lib/supabase.ts and used directly in hooks
// The pre-built pages carry the photos, reviews, prices etc. from when the site was last
// published. Once the page has opened, fetch the latest from the API so anything added since
// (e.g. a new gallery photo) shows up without a redeploy.
function RefreshBuiltData({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (enabled) void queryClient.invalidateQueries();
  }, [enabled]);
  return null;
}

const root = document.getElementById("root")!;
const ssrState = (window as unknown as { __RQ_STATE__?: unknown }).__RQ_STATE__;
const usePrebuilt = root.dataset.ssr === "1" && Boolean(ssrState) && root.dataset.path === window.location.pathname;

const app = (
  <StrictMode>
    <App />
    <RefreshBuiltData enabled={usePrebuilt} />
  </StrictMode>
);

// Pages pre-rendered at build time (scripts/prerender-head.ts) already contain the page's HTML:
// reuse it instead of drawing the page again. Everything else renders normally.
// Only when the address matches the pre-built page exactly (e.g. not "/memberships/" with a slash).
if (usePrebuilt) {
  hydrate(queryClient, ssrState);
  hydrateRoot(root, app, {
    onRecoverableError: (error) => console.warn("[hydrate]", error instanceof Error ? error.message : error),
  });
} else {
  createRoot(root).render(app);
}
