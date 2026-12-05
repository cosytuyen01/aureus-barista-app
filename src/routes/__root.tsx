import "@fontsource-variable/geist-mono"

import type { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router"
import type { CSSProperties, ReactNode } from "react"
import { Toaster } from "sonner"

import appCss from "@/styles/globals.css?url"
import { createThemeInitScript } from "@/components/theme-provider"
import { siteConfig } from "@/config/site"
import { getLocale } from "@/paraglide/runtime"
import { RootProviders } from "@/providers/root-providers"

const themeInitScript = createThemeInitScript()

/** Font tokens on `<html>`; `globals.css` reads them via `font-sans`/`font-mono`. */
const FONT_VARIABLES = {
  "--font-sans": "'Be Vietnam Pro', ui-sans-serif, system-ui, sans-serif",
  "--font-mono": "'Geist Mono Variable', ui-monospace, monospace",
} as CSSProperties

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "light dark" },
      { title: siteConfig.name },
      { name: "description", content: siteConfig.description },
      { name: "author", content: siteConfig.authors.name },
      { name: "creator", content: siteConfig.authors.name },
      { name: "publisher", content: siteConfig.copyright.name },
      {
        name: "format-detection",
        content: "telephone=no, address=no, email=no",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "vi" },
      { property: "og:url", content: siteConfig.url },
      { property: "og:title", content: siteConfig.name },
      { property: "og:description", content: siteConfig.description },
      { property: "og:site_name", content: siteConfig.name },
      // Next derived these from `openGraph` (no image: card "summary");
      // routes that set their own win.
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: siteConfig.name },
      { name: "twitter:description", content: siteConfig.description },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap",
      },
      { rel: "author", href: siteConfig.authors.url },
      { rel: "icon", href: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html
      lang={getLocale()}
      suppressHydrationWarning
      className="font-sans antialiased"
      style={FONT_VARIABLES}
    >
      <head>
        {/* Applies the stored theme before first paint (no light flash in dark mode). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
        {/* Rendered here, not in head(): the router keeps one meta per name. */}
        <meta
          name="theme-color"
          content="#ffffff"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#0a0a0a"
          media="(prefers-color-scheme: dark)"
        />
      </head>
      <body>
        <Toaster position="top-center" />
        {/* The cookie read stays off, as in the Next app, until the i18n library owns locale. */}
        <RootProviders>{children}</RootProviders>
        <Scripts />
      </body>
    </html>
  )
}
