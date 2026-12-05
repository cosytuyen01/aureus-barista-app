import { Phone, X } from "lucide-react"
import { useState } from "react"

import { siteConfig } from "@/config/site"
import { m } from "@/lib/i18n/messages"
import { cn } from "@/lib/utils"

function ZaloGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M24 4C12.95 4 4 12.2 4 22.4c0 5.55 2.7 10.5 6.95 13.85L9 44l8.15-2.65C19.35 42.1 21.6 42.55 24 42.55 35.05 42.55 44 34.35 44 24.15S35.05 4 24 4zm5.85 27.15c-.75.35-4.35 2.15-5.05 2.25-.65.1-1.45.15-2.35-.15-.55-.2-1.25-.4-2.15-.8-3.8-1.65-6.25-5.75-6.45-6.05-.2-.25-1.55-2.05-1.55-3.9s.95-2.75 1.35-3.15c.35-.35.8-.45 1.1-.45h.8c.25 0 .6-.1.95.7.35.85 1.2 2.95 1.3 3.15.1.2.2.45.05.7-.15.3-.25.45-.5.7-.25.25-.5.55-.75.75-.25.2-.5.45-.2.85.3.4 1.3 2.15 2.8 3.5 1.9 1.7 3.45 2.25 3.95 2.5.5.25.8.2 1.1-.1.3-.3 1.25-1.45 1.6-1.95.35-.5.7-.4 1.15-.25.45.2 2.85 1.35 3.35 1.6.5.25.8.35.95.55.1.2.1.95-.4 1.85z"
      />
    </svg>
  )
}

/**
 * W10 — Nút liên hệ nổi (FAB): gọi điện + Zalo, hiện trên mọi trang landing.
 */
export function FloatingContact() {
  const [open, setOpen] = useState(false)
  const phoneDigits = siteConfig.contact.phone.replace(/\s/g, "")
  const zaloHref = `https://zalo.me/${siteConfig.contact.zalo}`
  const telHref = `tel:${phoneDigits}`

  return (
    <div className="pointer-events-none fixed right-4 bottom-5 z-[60] flex flex-col items-end gap-3 md:right-6 md:bottom-7">
      <div
        className={cn(
          "pointer-events-auto flex flex-col items-end gap-2 transition-all duration-200",
          open
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-2 opacity-0"
        )}
        aria-hidden={!open}
      >
        <a
          href={telHref}
          className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-brand-secondary shadow-[0_12px_28px_-10px_rgb(15_60_4_/_0.4)] ring-1 ring-brand-secondary/10 transition hover:bg-primary/10"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-white">
            <Phone className="size-4" aria-hidden />
          </span>
          {m["landing.fab.call"]()}
        </a>
        <a
          href={zaloHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-brand-secondary shadow-[0_12px_28px_-10px_rgb(15_60_4_/_0.4)] ring-1 ring-brand-secondary/10 transition hover:bg-primary/10"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-[#0068FF] text-white">
            <ZaloGlyph className="size-4" />
          </span>
          {m["landing.fab.zalo"]()}
        </a>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? m["landing.fab.close"]() : m["landing.fab.open"]()}
        data-open={open ? "true" : "false"}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "landing-fab pointer-events-auto flex size-14 items-center justify-center rounded-full text-white shadow-[0_16px_36px_-12px_rgb(15_60_4_/_0.55)] transition duration-200 hover:scale-105 active:scale-95",
          open
            ? "bg-brand-secondary hover:bg-brand-secondary/90"
            : "bg-primary hover:bg-primary/90"
        )}
      >
        <span className="landing-fab__icon">
          {open ? (
            <X className="size-6" aria-hidden />
          ) : (
            <Phone className="size-6" aria-hidden />
          )}
        </span>
      </button>
    </div>
  )
}

export default FloatingContact
