import { fileURLToPath } from "node:url"

import { paraglideVitePlugin } from "@inlang/paraglide-js"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { nitro } from "nitro/vite"
import { defineConfig } from "vite"
import svgr from "vite-plugin-svgr"

export default defineConfig({
  server: { port: 3005, strictPort: true },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  plugins: [
    // Locale from the cookie (default name), else the base locale `vi`; URLs
    // carry no locale prefix. `src/server.ts` sets it per request.
    paraglideVitePlugin({
      project: "./project.inlang",
      outdir: "./src/paraglide",
      strategy: ["cookie", "baseLocale"],
    }),
    tanstackStart(),
    // Pre-compressed gzip/brotli copies of public assets, served by Accept-Encoding;
    // the Node server does not compress responses on its own.
    nitro({ compressPublicAssets: true }),
    viteReact(),
    // `import Icon from "./icon.svg?react"` → React component (types: vite-plugin-svgr/client).
    svgr(),
    tailwindcss(),
  ],
})
