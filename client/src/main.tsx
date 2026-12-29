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
if (root.dataset.ssr === "1" && ssrState) {
  hydrate(queryClient, ssrState);
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
