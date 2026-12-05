import type { CSSProperties } from "react"

import { AppImage } from "@/components/data-display/app-image"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { HOME_TESTIMONIALS } from "../lib/home-content"
import { LandingReveal } from "./landing-reveal"
import { SectionHeading } from "./primitives/section-heading"

export function HomeTestimonials() {
  return (
    <LandingReveal
      as="section"
      variant="up"
      className="py-14 md:py-20"
    >
      <LandingContainer>
        <LandingReveal variant="fade" delay={40}>
          <SectionHeading
            align="center"
            className="mx-auto"
            titleLead={m["landing.home.testimonials.titleLead"]()}
            titleAccent={m["landing.home.testimonials.titleAccent"]()}
          />
        </LandingReveal>

        <LandingReveal
          as="ul"
          variant="up"
          delay={100}
          className="landing-reveal-stagger mt-12 grid gap-5 md:grid-cols-3"
        >
          {HOME_TESTIMONIALS.map((item, index) => (
            <li
              key={item.key}
              data-reveal-child
              style={
                {
                  "--reveal-child-delay": `${index * 90}ms`,
                } as CSSProperties
              }
              className="landing-glass-strong rounded-[1.35rem] p-6"
            >
              <p className="text-sm leading-7 text-foreground/70">
                “{lookupMessage(`landing.home.testimonials.${item.key}.quote`)}”
              </p>
              <div className="mt-6 flex items-center gap-3">
                <AppImage
                  src={item.avatar}
                  alt=""
                  width={44}
                  height={44}
                  className="size-11 rounded-full object-cover ring-2 ring-white/80"
                />
                <div>
                  <p className="text-sm font-semibold text-brand-secondary">
                    {lookupMessage(`landing.home.testimonials.${item.key}.name`)}
                  </p>
                  <p className="text-xs text-foreground/55">
                    {lookupMessage(`landing.home.testimonials.${item.key}.role`)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </LandingReveal>
      </LandingContainer>
    </LandingReveal>
  )
}
