import { HomeAbout } from "../components/home-about"
import { HomeCategories } from "../components/home-categories"
import { HomeHero } from "../components/home-hero"
import { HomeSampleCta } from "../components/home-sample-cta"
import { HomeTestimonials } from "../components/home-testimonials"

/** Trang chủ Aureus Barista (W1) — nền bg.png, hero herobanner, style glass. */
export default function HomeScreen() {
  return (
    <>
      <HomeHero />
      <HomeCategories />
      <HomeAbout />
      <HomeTestimonials />
      <HomeSampleCta />
    </>
  )
}
