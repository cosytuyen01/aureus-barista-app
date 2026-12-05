import {
  ArrowRight,
  Check,
  Handshake,
  Leaf,
  Package,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"

import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import {
  HOME_ABOUT_IMAGE,
  HOME_ABOUT_POINTS,
  HOME_STATS,
} from "../lib/home-content"
import { LandingBadge } from "./landing-badge"
import { LandingReveal } from "./landing-reveal"

type AboutStatKey = (typeof HOME_STATS)[number]["key"]

const STAT_ICONS: Record<AboutStatKey, LucideIcon> = {
  standard: ShieldCheck,
  capacity: Package,
  partners: Handshake,
}

/**
 * Khối About đúng mẫu:
 * [ảnh kho dọc] — [badge + title + copy + checklist ngang + CTA] — [thẻ stats glass]
 * Ảnh và thẻ stats cùng chiều cao; cột giữa không bọc glass; không vượt LandingContainer.
 */
export function HomeAbout() {
  return (
    <LandingReveal
      as="section"
      id="about"
      variant="up"
      className="scroll-mt-24 py-12 md:py-16 lg:py-20"
    >
      <LandingContainer>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-10 xl:gap-12">
          {/* Ảnh trái — chiều cao bám khối text (không cố định 3/4) */}
          <LandingReveal
            as="figure"
            variant="left"
            delay={60}
            className="relative mx-auto aspect-[16/11] w-full max-w-[20rem] shrink-0 overflow-hidden rounded-[2rem] shadow-[0_24px_48px_-28px_rgb(15_60_4_/_0.4)] lg:mx-0 lg:aspect-auto lg:w-[18.75rem] lg:max-w-none xl:w-[20.5rem]"
          >
            <AppImage
              src={HOME_ABOUT_IMAGE}
              alt={m["landing.home.about.imageAlt"]()}
              width={656}
              height={520}
              sizes="(min-width: 1024px) 328px, 320px"
              className="absolute inset-0 size-full object-cover"
            />
          </LandingReveal>

          {/* Copy giữa — neo chiều cao hàng trên desktop */}
          <LandingReveal
            variant="fade"
            delay={120}
            className="flex min-w-0 flex-1 flex-col justify-center gap-4 sm:gap-5 lg:px-2"
          >
            <LandingBadge icon={Leaf} className="w-fit">
              {m["landing.home.about.eyebrow"]()}
            </LandingBadge>

            <h2 className="max-w-[18ch] text-balance text-[1.75rem] font-bold tracking-tight text-brand-secondary sm:text-[2rem] sm:leading-[1.2] xl:text-[2.15rem]">
              {m["landing.home.about.title"]()}
            </h2>

            <p className="max-w-md text-sm leading-7 text-foreground/60 sm:text-[0.95rem] sm:leading-7">
              {m["landing.home.about.subtitle"]()}
            </p>

            <ul className="flex flex-row flex-wrap items-center gap-x-7 gap-y-3">
              {HOME_ABOUT_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-sm font-semibold text-brand-secondary"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {lookupMessage(`landing.home.about.points.${point}`)}
                </li>
              ))}
            </ul>

            <AppLink
              href="/gioi-thieu/"
              className="mt-1 inline-flex h-11 w-fit items-center gap-2 rounded-full border border-brand-secondary/12 bg-white px-6 text-sm font-semibold text-brand-secondary shadow-[0_8px_22px_-14px_rgb(15_60_4_/_0.4)] transition hover:bg-white/90"
            >
              {m["landing.home.about.cta"]()}
              <ArrowRight className="size-4" aria-hidden />
            </AppLink>
          </LandingReveal>

          {/* Stats phải — glass hẹp, kéo cùng cao với ảnh */}
          <LandingReveal
            as="aside"
            variant="right"
            delay={180}
            className="landing-glass-strong mx-auto flex w-full max-w-[17rem] shrink-0 flex-col justify-center gap-5 self-center rounded-[2rem] px-6 py-7 sm:max-w-[18rem] lg:mx-0 lg:w-[15.5rem] lg:max-w-none xl:w-[16.75rem]"
          >
            {HOME_STATS.map((stat) => {
              const Icon = STAT_ICONS[stat.key]
              return (
                <div key={stat.key} className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[1.45rem] leading-none font-bold tracking-tight text-brand-secondary">
                      {lookupMessage(
                        `landing.home.about.stats.${stat.key}.value`
                      )}
                    </p>
                    <p className="mt-1 text-[0.8125rem] leading-snug text-foreground/55">
                      {lookupMessage(
                        `landing.home.about.stats.${stat.key}.label`
                      )}
                    </p>
                  </div>
                </div>
              )
            })}
          </LandingReveal>
        </div>
      </LandingContainer>
    </LandingReveal>
  )
}
