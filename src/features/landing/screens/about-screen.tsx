import {
  ArrowRight,
  Check,
  Handshake,
  Leaf,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { LANDING_SAMPLE_HREF } from "@/config/nav"
import { siteConfig } from "@/config/site"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { HomeSampleCta } from "../components/home-sample-cta"
import { LandingBadge } from "../components/landing-badge"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import {
  ABOUT_HERO_IMAGE,
  ABOUT_MILESTONES,
  ABOUT_PILLARS,
  ABOUT_PROCESS_IMAGE,
  ABOUT_PROCESS_STEPS,
  ABOUT_WAREHOUSE_IMAGE,
} from "../lib/about-content"
import { HOME_STATS } from "../lib/home-content"
import { productPath } from "../lib/product-content"

const PILLAR_ICONS: Record<
  (typeof ABOUT_PILLARS)[number]["icon"],
  LucideIcon
> = {
  Leaf,
  Shield: ShieldCheck,
  Sparkles,
  Handshake,
}

type AboutStatKey = (typeof HOME_STATS)[number]["key"]

const STAT_ICONS: Record<AboutStatKey, LucideIcon> = {
  standard: ShieldCheck,
  capacity: Package,
  partners: Handshake,
}

/** Trang Giới thiệu (W2) — câu chuyện thương hiệu, giá trị, quy trình, kho. */
export function AboutScreen() {
  return (
    <>
      <article className="pt-[calc(var(--landing-header-height)+1.75rem)] pb-12 md:pb-16">
        <LandingContainer>
          <header className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            <LandingReveal eager variant="left">
              <LandingBadge icon={Leaf} className="w-fit">
                {m["landing.about.eyebrow"]()}
              </LandingBadge>
              <h1 className="mt-4 max-w-[18ch] text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-4xl md:leading-tight">
                {m["landing.about.title"]()}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-foreground/65 md:text-base md:leading-8">
                {m["landing.about.lead"]()}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <AppLink
                  href={LANDING_SAMPLE_HREF}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-secondary px-6 text-sm font-semibold text-white transition hover:bg-brand-secondary/90"
                >
                  {m["landing.nav.sample"]()}
                  <ArrowRight className="size-3.5" aria-hidden />
                </AppLink>
                <AppLink
                  href={productPath()}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-brand-secondary/15 bg-white px-5 text-sm font-semibold text-brand-secondary"
                >
                  {m["landing.about.ctaCatalog"]()}
                </AppLink>
              </div>
            </LandingReveal>

            <LandingReveal
              as="figure"
              eager
              delay={120}
              variant="right"
              className="overflow-hidden rounded-[1.75rem] shadow-[0_24px_50px_-30px_rgb(15_60_4_/_0.35)]"
            >
              <AppImage
                src={ABOUT_HERO_IMAGE}
                alt={m["landing.about.heroImageAlt"]()}
                width={960}
                height={720}
                className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
              />
            </LandingReveal>
          </header>

          <LandingReveal
            as="section"
            variant="up"
            className="mt-16 md:mt-20"
            aria-labelledby="about-story"
          >
            <div className="landing-glass-strong rounded-[1.75rem] px-6 py-8 md:px-10 md:py-10">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                {m["landing.about.storyEyebrow"]()}
              </p>
              <h2
                id="about-story"
                className="mt-2 max-w-[28ch] text-balance text-2xl font-bold tracking-tight text-brand-secondary md:text-[1.75rem]"
              >
                {m["landing.about.storyTitle"]()}
              </h2>
              <div className="mt-5 grid gap-5 text-sm leading-7 text-foreground/65 md:grid-cols-2 md:gap-8 md:text-[0.95rem] md:leading-8">
                <p>{m["landing.about.storyBody1"]()}</p>
                <p>{m["landing.about.storyBody2"]()}</p>
              </div>
            </div>
          </LandingReveal>

          <LandingReveal
            as="section"
            variant="up"
            className="landing-reveal-stagger mt-14 md:mt-16"
            aria-labelledby="about-pillars"
          >
            <div className="mx-auto max-w-2xl text-center">
              <h2
                id="about-pillars"
                className="text-2xl font-bold tracking-tight text-brand-secondary"
              >
                {m["landing.about.pillarsTitle"]()}
              </h2>
              <p className="mt-2 text-sm text-foreground/55">
                {m["landing.about.pillarsSubtitle"]()}
              </p>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ABOUT_PILLARS.map((pillar, index) => {
                const Icon = PILLAR_ICONS[pillar.icon]
                return (
                  <li
                    key={pillar.key}
                    data-reveal-child
                    style={revealChildStyle(index, 80)}
                    className="landing-glass-strong flex flex-col rounded-[1.5rem] px-5 py-6"
                  >
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <p className="mt-4 font-bold text-brand-secondary">
                      {lookupMessage(
                        `landing.about.pillars.${pillar.key}.title`
                      )}
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-foreground/60">
                      {lookupMessage(
                        `landing.about.pillars.${pillar.key}.body`
                      )}
                    </p>
                  </li>
                )
              })}
            </ul>
          </LandingReveal>

          <LandingReveal
            as="section"
            variant="up"
            className="mt-14 md:mt-16"
            aria-labelledby="about-process"
          >
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
              <figure className="overflow-hidden rounded-[1.75rem] shadow-[0_24px_50px_-30px_rgb(15_60_4_/_0.35)] lg:sticky lg:top-[calc(var(--landing-header-height)+1rem)]">
                <AppImage
                  src={ABOUT_PROCESS_IMAGE}
                  alt={m["landing.about.processImageAlt"]()}
                  width={800}
                  height={960}
                  className="aspect-[4/5] w-full object-cover"
                />
              </figure>

              <div>
                <h2
                  id="about-process"
                  className="text-2xl font-bold tracking-tight text-brand-secondary"
                >
                  {m["landing.about.processTitle"]()}
                </h2>
                <p className="mt-2 text-sm text-foreground/55">
                  {m["landing.about.processSubtitle"]()}
                </p>
                <ol className="mt-8 space-y-4">
                  {ABOUT_PROCESS_STEPS.map((step, index) => (
                    <li
                      key={step.key}
                      className="landing-glass-strong flex gap-4 rounded-[1.35rem] px-5 py-5"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-secondary text-sm font-bold text-white">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-brand-secondary">
                          {lookupMessage(
                            `landing.about.process.${step.key}.title`
                          )}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-foreground/60">
                          {lookupMessage(
                            `landing.about.process.${step.key}.body`
                          )}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </LandingReveal>

          <LandingReveal
            as="section"
            variant="scale"
            className="mt-14 md:mt-16"
            aria-label={m["landing.about.statsAria"]()}
          >
            <ul className="landing-glass-strong grid gap-5 rounded-[1.75rem] px-6 py-7 sm:grid-cols-3 sm:px-8 md:py-8">
              {HOME_STATS.map((stat) => {
                const Icon = STAT_ICONS[stat.key]
                return (
                  <li key={stat.key} className="flex items-center gap-3.5">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[1.45rem] leading-none font-bold tracking-tight text-brand-secondary">
                        {lookupMessage(
                          `landing.home.about.stats.${stat.key}.value`
                        )}
                      </p>
                      <p className="mt-1 text-sm text-foreground/55">
                        {lookupMessage(
                          `landing.home.about.stats.${stat.key}.label`
                        )}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </LandingReveal>

          <LandingReveal
            as="section"
            variant="up"
            className="mt-14 md:mt-16"
            aria-labelledby="about-warehouse"
          >
            <div className="grid items-stretch gap-6 overflow-hidden rounded-[1.75rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-0">
              <figure className="min-h-[14rem] overflow-hidden lg:min-h-0">
                <AppImage
                  src={ABOUT_WAREHOUSE_IMAGE}
                  alt={m["landing.about.warehouseImageAlt"]()}
                  width={900}
                  height={700}
                  className="size-full min-h-[14rem] object-cover lg:min-h-full"
                />
              </figure>
              <div className="landing-glass-strong flex flex-col justify-center rounded-[1.75rem] px-6 py-8 lg:rounded-l-none md:px-9 md:py-10">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
                  <MapPin className="size-3.5" aria-hidden />
                  {m["landing.about.warehouseEyebrow"]()}
                </p>
                <h2
                  id="about-warehouse"
                  className="mt-2 text-2xl font-bold tracking-tight text-brand-secondary"
                >
                  {m["landing.about.warehouseTitle"]()}
                </h2>
                <p className="mt-3 text-sm leading-7 text-foreground/65">
                  {m["landing.about.warehouseBody"]()}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {ABOUT_MILESTONES.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-start gap-2.5 text-sm font-medium text-brand-secondary"
                    >
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                        <Check className="size-3" strokeWidth={3} aria-hidden />
                      </span>
                      {lookupMessage(
                        `landing.about.milestones.${item.key}`
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-foreground/55">
                  {m["landing.about.warehouseAddress"]({
                    address: siteConfig.contact.address,
                  })}
                </p>
                <AppLink
                  href="/lien-he/"
                  className="mt-5 inline-flex h-11 w-fit items-center gap-2 rounded-full border border-brand-secondary/12 bg-white px-5 text-sm font-semibold text-brand-secondary"
                >
                  {m["landing.about.ctaContact"]()}
                  <ArrowRight className="size-3.5" aria-hidden />
                </AppLink>
              </div>
            </div>
          </LandingReveal>
        </LandingContainer>
      </article>

      <HomeSampleCta />
    </>
  )
}
