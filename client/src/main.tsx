import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { hydrate } from "@tanstack/react-query";
import App from "./App";
import { queryClient } from "./lib/queryClient";
import "./index.css";

// Supabase client is initialized in lib/supabase.ts and used directly in hooks
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const root = document.getElementById("root")!;
const ssrState = (window as unknown as { __RQ_STATE__?: unknown }).__RQ_STATE__;

// Pages pre-rendered at build time (scripts/prerender-head.ts) already contain the page's HTML:
// reuse it instead of drawing the page again. Everything else renders normally.
// Only when the address matches the pre-built page exactly (e.g. not "/memberships/" with a slash).
if (root.dataset.ssr === "1" && ssrState && root.dataset.path === window.location.pathname) {
  hydrate(queryClient, ssrState);
  hydrateRoot(root, app, {
    onRecoverableError: (error) => console.warn("[hydrate]", error instanceof Error ? error.message : error),
  });
} else {
  createRoot(root).render(app);
}
