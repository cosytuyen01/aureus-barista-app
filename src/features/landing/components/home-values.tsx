import { Handshake, Leaf, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react"

import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { HOME_VALUES } from "../lib/home-content"

const ICONS: Record<(typeof HOME_VALUES)[number]["icon"], LucideIcon> = {
  Leaf,
  Shield: ShieldCheck,
  Sparkles,
  Handshake,
}

/** Một thanh glass chứa 4 giá trị — đúng bố cục mẫu hero. */
export function HomeValues() {
  return (
    <section
      aria-label={m["landing.home.values.aria"]()}
      className="pb-10 md:pb-14"
    >
      <LandingContainer>
        <ul className="landing-glass-strong grid gap-4 rounded-[1.75rem] px-4 py-5 sm:grid-cols-2 sm:px-6 md:py-6 lg:grid-cols-4 lg:gap-2 lg:px-4">
          {HOME_VALUES.map((item, index) => {
            const Icon = ICONS[item.icon]
            return (
              <li
                key={item.key}
                className={
                  index > 0
                    ? "flex items-start gap-3 lg:border-l lg:border-brand-secondary/10 lg:pl-5"
                    : "flex items-start gap-3 lg:pl-2"
                }
              >
                <span className="landing-glass flex size-12 shrink-0 items-center justify-center rounded-2xl text-primary">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
                    <Icon className="size-4" aria-hidden />
                  </span>
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="font-bold text-brand-secondary">
                    {lookupMessage(`landing.home.values.${item.key}.title`)}
                  </p>
                  <p className="mt-0.5 text-sm text-foreground/60">
                    {lookupMessage(`landing.home.values.${item.key}.body`)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </LandingContainer>
    </section>
  )
}
