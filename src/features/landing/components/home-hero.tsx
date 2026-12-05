import { ArrowRight, Leaf, Play } from "lucide-react"
import type { CSSProperties } from "react"

import { AppImage } from "@/components/data-display/app-image"
import { ButtonApp } from "@/components/general"
import { AppLink } from "@/components/navigation/app-link"
import { LandingContainer } from "@/layouts/landing"
import { m } from "@/lib/i18n/messages"

import { HOME_HERO_BANNER } from "../lib/home-content"
import { HomeValues } from "./home-values"
import { LandingBadge } from "./landing-badge"

function heroDelay(ms: number): CSSProperties {
  return { "--hero-delay": `${ms}ms` } as CSSProperties
}

export function HomeHero() {
  return (
    <section className="relative overflow-x-clip pt-[var(--landing-header-height)]">
      <LandingContainer className="grid items-center gap-6 pb-0 pt-10 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] md:gap-6 md:pt-12 lg:pt-14">
        <div className="relative z-10 flex flex-col items-start gap-5 md:gap-6 md:pb-28">
          <div className="landing-hero-load" style={heroDelay(40)}>
            <LandingBadge icon={Leaf}>
              {m["landing.home.hero.eyebrow"]()}
            </LandingBadge>
          </div>

          <h1
            className="landing-hero-load landing-hero-load--from-up max-w-xl text-balance text-4xl font-bold tracking-tight text-brand-secondary sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]"
            style={heroDelay(120)}
          >
            <span className="block">{m["landing.home.hero.titleLead"]()}</span>
            <span className="block">{m["landing.home.hero.titleTail"]()}</span>
          </h1>

          <p
            className="landing-hero-load max-w-md text-base leading-7 text-brand-secondary/70 md:text-[1.05rem]"
            style={heroDelay(220)}
          >
            {m["landing.home.hero.description"]()}
          </p>

          <div
            className="landing-hero-load flex flex-wrap items-center gap-3 pt-1"
            style={heroDelay(320)}
          >
            <ButtonApp
              asChild
              size="lg"
              className="h-11 rounded-full bg-brand-secondary px-6 text-sm text-white shadow-[0_12px_28px_-10px_rgb(15_60_4_/_0.55)] hover:bg-brand-secondary/90"
            >
              <AppLink href="/san-pham/" className="inline-flex items-center gap-2">
                {m["landing.home.hero.ctaProducts"]()}
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </ButtonApp>

            <ButtonApp
              asChild
              variant="outline"
              size="lg"
              className="landing-glass h-11 rounded-full border-white/60 px-4 text-sm font-semibold text-brand-secondary shadow-none"
            >
              <AppLink href="/gioi-thieu/" className="inline-flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                  <Play className="size-3.5 fill-current" aria-hidden />
                </span>
                {m["landing.home.hero.ctaAbout"]()}
              </AppLink>
            </ButtonApp>
          </div>
        </div>

        <div
          className="landing-hero-load landing-hero-load--from-right landing-hero-load--scale relative z-0 mx-auto w-[108%] max-w-none origin-bottom scale-[1.02] sm:w-[108%] md:w-[112%] md:translate-y-4 md:scale-105 lg:w-[115%] lg:translate-y-5 lg:scale-[1.08]"
          style={heroDelay(180)}
        >
          <AppImage
            src={HOME_HERO_BANNER}
            alt={m["landing.home.hero.imagePrimaryAlt"]()}
            width={1100}
            height={1030}
            className="mx-auto h-auto w-full object-contain drop-shadow-[0_32px_48px_-20px_rgb(15_60_4_/_0.28)]"
            fetchPriority="high"
          />
        </div>
      </LandingContainer>

      {/* Thanh tiêu chí đè lên đáy herobanner */}
      <div
        className="landing-hero-load relative z-20 -mt-8 sm:-mt-12 md:-mt-16 lg:-mt-20"
        style={heroDelay(480)}
      >
        <HomeValues />
      </div>
    </section>
  )
}
