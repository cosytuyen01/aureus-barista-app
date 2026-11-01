import { AppLink } from "@/components/navigation/app-link"
import { Button } from "@/components/ui/button"
import { LANDING_LOGIN_HREF } from "@/config/nav"
import { siteConfig } from "@/config/site"
import { LandingContainer } from "@/layouts/landing"
import { m } from "@/lib/i18n/messages";

/** Trang chủ công khai tối giản — dự án mới thay bằng landing của mình. */
export default function HomeScreen() {
  return (
    <section className="py-20 md:py-28">
      <LandingContainer className="flex flex-col items-start gap-5 md:gap-6">
        <p className="text-sm font-medium text-muted-foreground">
          {siteConfig.name}
        </p>
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
          {m["landing.home.title"]()}
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          {m["landing.home.description"]()}
        </p>
        <Button asChild size="lg" className="mt-2">
          <AppLink href={LANDING_LOGIN_HREF}>{m["landing.home.cta"]()}</AppLink>
        </Button>
      </LandingContainer>
    </section>
  )
}