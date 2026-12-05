import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react"
import { useState, type FormEvent, type ReactNode } from "react"

import { AppLink } from "@/components/navigation/app-link"
import { LANDING_SAMPLE_HREF } from "@/config/nav"
import { siteConfig } from "@/config/site"
import { LandingContainer } from "@/layouts/landing"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { LandingBadge } from "../components/landing-badge"
import {
  LandingReveal,
  revealChildStyle,
} from "../components/landing-reveal"
import {
  CONTACT_HOURS,
  CONTACT_SHOP_OPTIONS,
} from "../lib/contact-content"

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

const fieldClassName =
  "h-11 w-full rounded-xl border border-brand-secondary/12 bg-white px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40"

/** Trang Liên hệ — kênh liên lạc, giờ làm việc, form gửi yêu cầu (mock). */
export function ContactScreen() {
  const [submitted, setSubmitted] = useState(false)
  const phoneDigits = siteConfig.contact.phone.replace(/\s/g, "")
  const telHref = `tel:${phoneDigits}`
  const mailHref = `mailto:${siteConfig.contact.email}`
  const zaloHref = `https://zalo.me/${siteConfig.contact.zalo}`
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.contact.address)}`

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <article className="pt-[calc(var(--landing-header-height)+1.75rem)] pb-14 md:pb-20">
      <LandingContainer>
        <LandingReveal
          as="header"
          eager
          variant="scale"
          className="landing-glass-strong mx-auto max-w-3xl rounded-[1.75rem] px-6 py-10 text-center md:px-10 md:py-12"
        >
          <LandingBadge icon={MessageCircle} className="mx-auto">
            {m["landing.contact.eyebrow"]()}
          </LandingBadge>
          <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-brand-secondary md:text-4xl">
            {m["landing.contact.title"]()}
          </h1>
          <p className="mt-3 text-sm leading-7 text-foreground/60 md:text-base">
            {m["landing.contact.subtitle"]()}
          </p>
        </LandingReveal>

        <LandingReveal
          eager
          delay={100}
          variant="up"
          className="landing-reveal-stagger mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <div data-reveal-child style={revealChildStyle(0)}>
            <ContactChannel
              href={telHref}
              icon={
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Phone className="size-5" aria-hidden />
                </span>
              }
              label={m["landing.contact.channels.phone"]()}
              value={siteConfig.contact.phone}
            />
          </div>
          <div data-reveal-child style={revealChildStyle(1)}>
            <ContactChannel
              href={mailHref}
              icon={
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Mail className="size-5" aria-hidden />
                </span>
              }
              label={m["landing.contact.channels.email"]()}
              value={siteConfig.contact.email}
            />
          </div>
          <div data-reveal-child style={revealChildStyle(2)}>
            <ContactChannel
              href={zaloHref}
              external
              icon={
                <span className="flex size-11 items-center justify-center rounded-2xl bg-[#0068FF]/12 text-[#0068FF]">
                  <ZaloGlyph className="size-5" />
                </span>
              }
              label={m["landing.contact.channels.zalo"]()}
              value={m["landing.contact.channels.zaloValue"]()}
            />
          </div>
          <div data-reveal-child style={revealChildStyle(3)}>
            <ContactChannel
              href={mapsHref}
              external
              icon={
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <MapPin className="size-5" aria-hidden />
                </span>
              }
              label={m["landing.contact.channels.address"]()}
              value={siteConfig.contact.address}
            />
          </div>
        </LandingReveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start xl:gap-12">
          <LandingReveal
            as="section"
            variant="left"
            aria-labelledby="contact-form-title"
            className="landing-glass-strong rounded-[1.75rem] px-6 py-8 md:px-8 md:py-9"
          >
            <h2
              id="contact-form-title"
              className="text-xl font-bold tracking-tight text-brand-secondary md:text-2xl"
            >
              {m["landing.contact.form.title"]()}
            </h2>
            <p className="mt-2 text-sm text-foreground/55">
              {m["landing.contact.form.subtitle"]()}
            </p>

            {submitted ? (
              <div
                role="status"
                className="mt-8 flex flex-col items-start gap-3 rounded-2xl bg-primary/10 px-5 py-6"
              >
                <CheckCircle2 className="size-8 text-primary" aria-hidden />
                <p className="text-base font-bold text-brand-secondary">
                  {m["landing.contact.form.successTitle"]()}
                </p>
                <p className="text-sm leading-6 text-foreground/65">
                  {m["landing.contact.form.successBody"]()}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-sm font-semibold text-primary hover:underline"
                >
                  {m["landing.contact.form.sendAnother"]()}
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-7 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="contact-name"
                    label={m["landing.contact.form.name"]()}
                    required
                  >
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      className={fieldClassName}
                      placeholder={m["landing.contact.form.namePlaceholder"]()}
                    />
                  </Field>
                  <Field
                    id="contact-phone"
                    label={m["landing.contact.form.phone"]()}
                    required
                  >
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      className={fieldClassName}
                      placeholder={m["landing.contact.form.phonePlaceholder"]()}
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="contact-email"
                    label={m["landing.contact.form.email"]()}
                  >
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={fieldClassName}
                      placeholder={m["landing.contact.form.emailPlaceholder"]()}
                    />
                  </Field>
                  <Field
                    id="contact-shop"
                    label={m["landing.contact.form.shopType"]()}
                  >
                    <select
                      id="contact-shop"
                      name="shopType"
                      className={fieldClassName}
                      defaultValue=""
                    >
                      <option value="" disabled>
                        {m["landing.contact.form.shopTypePlaceholder"]()}
                      </option>
                      {CONTACT_SHOP_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {lookupMessage(
                            `landing.contact.form.shopTypes.${option}`
                          ) ?? option}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field
                  id="contact-message"
                  label={m["landing.contact.form.message"]()}
                  required
                >
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    className="w-full resize-y rounded-xl border border-brand-secondary/12 bg-white px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
                    placeholder={m["landing.contact.form.messagePlaceholder"]()}
                  />
                </Field>

                <p className="text-xs leading-5 text-foreground/50">
                  {m["landing.contact.form.privacy"]()}
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-secondary px-6 text-sm font-semibold text-white transition hover:bg-brand-secondary/90"
                  >
                    {m["landing.contact.form.submit"]()}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </button>
                  <AppLink
                    href={LANDING_SAMPLE_HREF}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-brand-secondary/15 bg-white px-5 text-sm font-semibold text-brand-secondary"
                  >
                    {m["landing.nav.sample"]()}
                  </AppLink>
                </div>
              </form>
            )}
          </LandingReveal>

          <LandingReveal
            as="aside"
            variant="right"
            delay={80}
            className="flex flex-col gap-5"
          >
            <section
              aria-labelledby="contact-hours"
              className="landing-glass-strong rounded-[1.75rem] px-6 py-7 md:px-7"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-primary">
                  <Clock3 className="size-5" aria-hidden />
                </span>
                <h2
                  id="contact-hours"
                  className="text-lg font-bold tracking-tight text-brand-secondary"
                >
                  {m["landing.contact.hours.title"]()}
                </h2>
              </div>
              <dl className="mt-5 space-y-3">
                {CONTACT_HOURS.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-baseline justify-between gap-3 border-b border-brand-secondary/10 pb-3 last:border-0 last:pb-0"
                  >
                    <dt className="text-sm text-foreground/55">
                      {lookupMessage(
                        `landing.contact.hours.${item.key}.label`
                      )}
                    </dt>
                    <dd className="text-sm font-semibold text-brand-secondary">
                      {lookupMessage(
                        `landing.contact.hours.${item.key}.value`
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-sm leading-6 text-foreground/60">
                {m["landing.contact.hours.note"]()}
              </p>
            </section>

            <section
              aria-labelledby="contact-map"
              className="landing-glass-strong overflow-hidden rounded-[1.75rem]"
            >
              <div className="px-6 pt-6 md:px-7">
                <h2
                  id="contact-map"
                  className="text-lg font-bold tracking-tight text-brand-secondary"
                >
                  {m["landing.contact.map.title"]()}
                </h2>
                <p className="mt-1.5 text-sm text-foreground/55">
                  {siteConfig.contact.address}
                </p>
              </div>
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative mt-5 block aspect-[16/11] overflow-hidden bg-[linear-gradient(145deg,rgb(107_149_42_/_0.18),rgb(15_60_4_/_0.12))]"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 20% 30%, rgb(255 255 255 / 0.55) 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, rgb(255 255 255 / 0.4) 0 1.5px, transparent 2.5px), radial-gradient(circle at 40% 80%, rgb(255 255 255 / 0.35) 0 1px, transparent 2px)",
                    backgroundSize: "48px 48px, 36px 36px, 28px 28px",
                  }}
                />
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-white text-primary shadow-md transition group-hover:scale-105">
                    <MapPin className="size-5" aria-hidden />
                  </span>
                  <span className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-brand-secondary backdrop-blur-sm">
                    {m["landing.contact.map.open"]()}
                  </span>
                </span>
              </a>
            </section>
          </LandingReveal>
        </div>
      </LandingContainer>
    </article>
  )
}

function ContactChannel({
  href,
  icon,
  label,
  value,
  external,
}: {
  href: string
  icon: ReactNode
  label: string
  value: string
  external?: boolean
}) {
  return (
    <a
      href={href}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : undefined)}
      className="landing-glass-strong flex gap-3.5 rounded-[1.5rem] px-5 py-5 transition hover:bg-white/80"
    >
      {icon}
      <span className="min-w-0">
        <span className="block text-xs font-semibold tracking-wide text-foreground/45 uppercase">
          {label}
        </span>
        <span className="mt-1 block text-sm font-semibold text-brand-secondary break-words">
          {value}
        </span>
      </span>
    </a>
  )
}

function Field({
  id,
  label,
  required,
  children,
}: {
  id: string
  label: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-brand-secondary"
      >
        {label}
        {required ? (
          <span className="text-primary" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children}
    </div>
  )
}
