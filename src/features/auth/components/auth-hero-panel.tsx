import { cn } from "@/lib"
import { SectionEyebrow } from "@/features/landing/components/primitives/section-heading"
import { m } from "@/lib/i18n/messages";

/**
 * Cột giới thiệu bên trái của màn đăng nhập. Dự án mới thay bằng ảnh hoặc
 * thông điệp của mình; copy lấy từ message `auth.hero.*` để không rơi chuỗi cứng.
 */
export default function AuthHeroPanel() {
  return (
    <div className="relative z-10 max-md:pt-16 max-md:pb-10 px-4 lg:px-12 lg:pr-14 pb-24 pt-10 xl:px-16">
      <SectionEyebrow
        className="text-xs xl:text-base max-md:text-primary/75"
        onDark
      >
        {m["auth.hero.eyebrow"]()}
      </SectionEyebrow>

      <h1
        className={cn(
          "relative mt-5 max-w-3xl",
          "text-2xl lg:text-4xl",
          "font-heading font-semibold leading-tight",
          "max-md:text-primary md:text-white"
        )}
      >
        {m["auth.hero.headline"]()}
        <span className="absolute -inset-x-12 -inset-y-24 -z-10 max-md:hidden animate-pulse rounded-full bg-primary/20 blur-3xl" />
      </h1>

      <p className="mt-4 max-w-lg text-sm leading-relaxed max-md:text-foreground/75 md:text-white/70">
        {m["auth.hero.subheadline"]()}
      </p>
    </div>
  )
}