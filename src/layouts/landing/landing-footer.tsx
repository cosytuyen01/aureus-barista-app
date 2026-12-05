import { AppLink } from "@/components/navigation/app-link"
import {
  LANDING_NAV,
  LANDING_POLICY_LINKS,
  LANDING_SAMPLE_HREF,
} from "@/config/nav"
import { siteConfig } from "@/config/site"
import { HOME_CATEGORIES } from "@/features/landing/lib/home-content"
import AppLogo from "@/layouts/protected/app-logo"
import { lookupMessage, m } from "@/lib/i18n/messages"

import { LandingContainer } from "./landing-container"

/**
 * Footer landing — glass panel trên nền lá; không dùng app-footer (cần SidebarProvider).
 */
export function LandingFooter() {
  const year = new Date().getFullYear()

  return (
    <footer id="contact" className="scroll-mt-24 pb-8">
      <LandingContainer>
        <div className="landing-glass-strong rounded-[1.5rem] px-6 py-10 md:px-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <AppLogo className="h-9" href="/" />
              <p className="mt-4 text-sm leading-6 text-foreground/65">
                {m["landing.footer.tagline"]()}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-brand-secondary">
                {m["landing.footer.quickLinks"]()}
              </p>
              <ul className="mt-4 space-y-2.5">
                {LANDING_NAV.map((item) => (
                  <li key={item.key}>
                    <AppLink
                      href={item.href}
                      className="text-sm text-foreground/65 hover:text-primary"
                    >
                      {lookupMessage(`landing.nav.${item.labelKey}`) ??
                        item.labelKey}
                    </AppLink>
                  </li>
                ))}
                <li>
                  <AppLink
                    href={LANDING_SAMPLE_HREF}
                    className="text-sm text-foreground/65 hover:text-primary"
                  >
                    {m["landing.nav.sample"]()}
                  </AppLink>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-brand-secondary">
                {m["landing.footer.categories"]()}
              </p>
              <ul className="mt-4 space-y-2.5">
                {HOME_CATEGORIES.map((category) => (
                  <li key={category.key}>
                    <AppLink
                      href={category.href}
                      className="text-sm text-foreground/65 hover:text-primary"
                    >
                      {lookupMessage(
                        `landing.home.categories.${category.key}`
                      ) ?? category.key}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-brand-secondary">
                {m["landing.footer.contact"]()}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-foreground/65">
                <li>
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                    className="hover:text-primary"
                  >
                    {siteConfig.contact.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="hover:text-primary"
                  >
                    {siteConfig.contact.email}
                  </a>
                </li>
                <li>{siteConfig.contact.address}</li>
              </ul>
              <p className="mt-6 text-sm font-semibold text-brand-secondary">
                {m["landing.footer.policies"]()}
              </p>
              <ul className="mt-3 space-y-2.5">
                {LANDING_POLICY_LINKS.map((policy) => (
                  <li key={policy.key}>
                    <AppLink
                      href={policy.href}
                      className="text-sm text-foreground/65 hover:text-primary"
                    >
                      {lookupMessage(`landing.nav.${policy.labelKey}`) ??
                        policy.labelKey}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-brand-secondary/10 pt-5 text-xs text-foreground/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year}{" "}
              <a
                href={siteConfig.copyright.url}
                rel="noopener noreferrer"
                className="text-brand-secondary/80 hover:text-primary"
              >
                {siteConfig.copyright.name}
              </a>
            </p>
            <div className="flex flex-wrap gap-4">
              <AppLink
                href="/chinh-sach/bao-mat/"
                className="hover:text-primary"
              >
                {m["landing.footer.privacy"]()}
              </AppLink>
              <AppLink
                href="/chinh-sach/thanh-toan/"
                className="hover:text-primary"
              >
                {m["landing.footer.terms"]()}
              </AppLink>
              <AppLink href="/lien-he/" className="hover:text-primary">
                {m["landing.nav.contact"]()}
              </AppLink>
            </div>
          </div>
        </div>
      </LandingContainer>
    </footer>
  )
}

export default LandingFooter
