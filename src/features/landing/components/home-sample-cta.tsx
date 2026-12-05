import { ArrowRight } from "lucide-react"
import { useNavigate } from "@tanstack/react-router"
import type { FormEvent } from "react"

import { LANDING_SAMPLE_HREF } from "@/config/nav"
import { LandingContainer } from "@/layouts/landing"
import { m } from "@/lib/i18n/messages"

import { LandingReveal } from "./landing-reveal"

/** Paper-plane doodle giữa copy và form — theo mock. */
function SamplePlaneDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 48"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        d="M8 30c18-2 32-14 48-18"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2.5 3.5"
        opacity="0.55"
      />
      <path
        d="M68 10l36 12-36 12 8-12-8-12z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <path
        d="M76 22h20"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  )
}

/**
 * CTA nhận mẫu theo mock: thanh xanh đậm ngang —
 * copy trái · doodle máy bay · email + nút phải.
 */
export function HomeSampleCta() {
  const navigate = useNavigate()

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate({ to: LANDING_SAMPLE_HREF })
  }

  return (
    <LandingReveal
      as="section"
      id="sample"
      variant="scale"
      className="scroll-mt-24 pb-14 md:pb-20"
    >
      <LandingContainer>
        <div className="landing-glass-dark relative overflow-hidden rounded-[1.75rem] px-6 py-7 text-white sm:px-8 md:rounded-[2rem] md:px-10 md:py-8 lg:px-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 -right-16 size-48 rounded-full bg-primary/30 blur-3xl"
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-6">
              <div className="min-w-0 shrink">
                <h2 className="text-balance text-xl font-bold tracking-tight sm:text-2xl md:text-[1.65rem]">
                  {m["landing.home.sample.title"]()}
                </h2>
                <p className="mt-1.5 text-sm text-white/80 sm:text-[0.95rem]">
                  {m["landing.home.sample.description"]()}
                </p>
              </div>
              <SamplePlaneDoodle className="hidden h-10 w-28 shrink-0 text-white/80 md:block lg:h-12 lg:w-32" />
            </div>

            <form
              onSubmit={onSubmit}
              className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto lg:max-w-xl lg:flex-1 lg:justify-end"
            >
              <label className="sr-only" htmlFor="home-sample-email">
                {m["landing.home.sample.emailLabel"]()}
              </label>
              <input
                id="home-sample-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={m["landing.home.sample.emailPlaceholder"]()}
                className="h-12 w-full min-w-0 rounded-full border-0 bg-white px-5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/45 sm:min-w-[14rem] lg:max-w-xs xl:max-w-sm"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-primary/90 px-6 text-sm font-semibold text-white shadow-[0_0_24px_-4px_rgb(107_149_42_/_0.65)] transition hover:bg-primary"
              >
                {m["landing.home.sample.submit"]()}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </LandingContainer>
    </LandingReveal>
  )
}
