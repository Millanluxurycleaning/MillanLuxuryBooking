// Build-time renderer: turns each page into HTML so the text Google reads first is exactly
// the text visitors see. Used by scripts/prerender-head.ts only (never shipped to browsers).
// The browser then "hydrates" this HTML (client/src/main.tsx) instead of drawing the page twice.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { Router as WouterRouter } from "wouter";
import { dehydrate } from "@tanstack/react-query";
import App from "./App";
import { queryClient } from "./lib/queryClient";

/** data: API responses keyed by URL (e.g. "/api/faqs"), fetched once at build time */
export function render(url: string, data: Record<string, unknown> = {}) {
  queryClient.clear();
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) queryClient.setQueryData([key], value);
  }
  // Only send the data this page actually uses to the browser.
  const used = new Set<string>();
  const cache = queryClient.getQueryCache();
  const build = cache.build.bind(cache);
  cache.build = ((client, options, state) => {
    used.add(JSON.stringify(options.queryKey));
    return build(client, options, state);
  }) as typeof cache.build;
  const html = renderToString(
    <StrictMode>
      <WouterRouter ssrPath={url}>
        <App />
      </WouterRouter>
    </StrictMode>,
  );
  cache.build = build;
  const state = dehydrate(queryClient, {
    shouldDehydrateQuery: (q) => q.state.status === "success" && used.has(JSON.stringify(q.queryKey)),
  });
  return { html, state };
}
