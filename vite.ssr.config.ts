// Build config for client/src/entry-server.tsx: renders pages to HTML at build time
// (see scripts/prerender-head.ts). Everything is bundled so it runs in plain Node.
import { defineConfig, mergeConfig } from "vite";
import base from "./vite.config";

export default mergeConfig(
  base,
  defineConfig({
    ssr: { noExternal: true },
    build: {
      ssr: "src/entry-server.tsx",
      outDir: "../dist/ssr",
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: { output: { format: "esm", entryFileNames: "entry-server.js" } },
    },
  }),
);
