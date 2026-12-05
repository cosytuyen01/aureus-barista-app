import { LandingContainer } from "@/layouts/landing"
import { m } from "@/lib/i18n/messages"

import { LandingReveal } from "../components/landing-reveal"

/** Trang công khai chờ nội dung W2–W9 — giữ layout/nav/FAB. */
export function PlaceholderScreen({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <section className="pt-[calc(var(--landing-header-height)+2.5rem)] pb-20">
      <LandingContainer>
        <LandingReveal
          eager
          variant="scale"
          className="landing-glass-strong mx-auto max-w-2xl rounded-[1.5rem] px-6 py-12 text-center md:px-10"
        >
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Aureus Barista
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-brand-secondary md:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-sm leading-7 text-foreground/65 md:text-base">
            {description ?? m["landing.placeholder.body"]()}
          </p>
        </LandingReveal>
      </LandingContainer>
    </section>
  )
}
