import { type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { APP_LOGO } from "@/config/assets"
import { siteConfig } from "@/config/site"

interface AuthWrapperProps {
  children?: ReactNode
}

/**
 * Bố cục màn đăng nhập: logo phía trên, form ở giữa.
 *
 * Nền dùng gradient CSS thay vì ảnh — đổi ảnh nền chỉ cần sửa class ở đây, và
 * template không mang theo ảnh chụp của bất kỳ sản phẩm nào.
 */
export default function AuthWrapper({ children }: AuthWrapperProps) {
  return (
    <div className="relative min-h-dvh">
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-background to-background"
        aria-hidden
      />

      <div className="relative flex min-h-dvh justify-center lg:bg-primary/15">
        {/* <section className="relative hidden h-full items-center lg:flex">
          <div aria-hidden className="auth-hero-scrim absolute inset-0 -z-10" />
          <AuthHeroPanel />
        </section> */}

        <div className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center gap-5 px-5 py-10 max-lg:justify-start max-lg:pt-14 max-lg:pb-8 sm:px-10 sm:max-lg:pt-16 lg:justify-center lg:overflow-y-auto lg:p-8">
          <Link
            to="/"
            className="w-56 shrink-0 sm:w-64 lg:hidden"
            aria-label={siteConfig.name}
          >
            <img
              src={APP_LOGO.icon}
              alt={`${siteConfig.name} Logo`}
              className="h-12 w-12 object-contain"
            />
          </Link>

          <div className="w-full max-w-md lg:flex lg:h-full lg:items-center lg:justify-center">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}