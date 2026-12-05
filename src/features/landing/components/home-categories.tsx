import { ArrowRight, BadgeCheck } from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { ButtonApp } from "@/components/general"
import { AppLink } from "@/components/navigation/app-link"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { HOME_CATEGORIES } from "../lib/home-content"
import { LandingBadge } from "./landing-badge"
import { LandingReveal, revealChildStyle } from "./landing-reveal"

/**
 * Một LandingReveal cho cả section — tránh nested opacity (IO miss → khoảng trống).
 * Stagger card bằng `data-reveal-child`.
 */
export function HomeCategories() {
  return (
    <LandingReveal
      as="section"
      id="categories"
      variant="up"
      className="landing-reveal-stagger scroll-mt-24 py-12 md:py-16"
    >
      <LandingContainer>
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <div
            data-reveal-child
            style={revealChildStyle(0, 80)}
            className="flex flex-col items-start gap-4"
          >
            <LandingBadge icon={BadgeCheck}>
              {m["landing.home.categories.eyebrow"]()}
            </LandingBadge>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-brand-secondary md:text-[1.85rem] md:leading-snug">
              <span className="block">
                {m["landing.home.categories.titleLead"]()}
              </span>
              <span className="block">
                {m["landing.home.categories.titleAccent"]()}
              </span>
            </h2>
            <p className="text-sm leading-6 text-foreground/60 md:text-[0.95rem]">
              {m["landing.home.categories.subtitle"]()}
            </p>
            <ButtonApp
              asChild
              className="mt-1 h-10 rounded-full bg-brand-secondary px-5 text-sm text-white hover:bg-brand-secondary/90"
            >
              <AppLink
                href="/san-pham/"
                className="inline-flex items-center gap-2"
              >
                {m["landing.home.categories.seeAll"]()}
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </ButtonApp>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 xl:gap-3">
            {HOME_CATEGORIES.map((category, index) => {
              const label =
                lookupMessage(`landing.home.categories.${category.key}`) ??
                category.key
              return (
                <li
                  key={category.key}
                  data-reveal-child
                  style={revealChildStyle(index + 1, 70)}
                >
                  <AppLink
                    href={category.href}
                    className="group flex h-full flex-col rounded-[1.5rem] border border-white/70 bg-white/55 p-2.5 shadow-[0_16px_40px_-20px_rgb(15_60_4_/_0.3)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-[1.1rem] bg-white/40">
                      <AppImage
                        src={category.image}
                        alt={label}
                        width={320}
                        height={320}
                        className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-white/70"
                      />
                    </div>

                    <span className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1.5">
                      <span className="truncate text-[0.8125rem] leading-tight font-bold text-brand-secondary sm:text-sm">
                        {label}
                      </span>
                      <ArrowRight
                        className="size-4 shrink-0 text-brand-secondary/70 transition group-hover:translate-x-0.5 group-hover:text-brand-secondary"
                        aria-hidden
                      />
                    </span>
                  </AppLink>
                </li>
              )
            })}
          </ul>
        </div>
      </LandingContainer>
    </LandingReveal>
  )
}
