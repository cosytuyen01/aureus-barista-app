import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { APP_LOGO } from "@/config/assets"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-provider"
import { ClientOnly, Link } from "@tanstack/react-router"
import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react"

const ResizeImage = lazy(() => import("@/components/data-display/resize-image"))

interface FormCardProps {
  title: string
  description?: string
  mobileTitle?: string
  mobileDescription?: string
  eyebrow?: string
  children?: ReactNode
  showLogo?: boolean
  logo?: string | null
  logoClassName?: string
  footer?: ReactNode
}

export default function FormCard({
  title,
  description,
  mobileTitle,
  mobileDescription,
  eyebrow = "Quản trị viên",
  logo,
  showLogo = true,
  logoClassName,
  footer,
  children,
}: FormCardProps) {
  const { resolvedTheme } = useTheme()

  const defaultLogo = useMemo(() => {
    return resolvedTheme === "dark"
      ? APP_LOGO.horizontalDark
      : APP_LOGO.horizontal
  }, [resolvedTheme])

  const displayTitle = mobileTitle ?? title
  const displayDescription = mobileDescription ?? description

  return (
    <Card
      className={cn(
        "w-full border-0 shadow-none lg:flex-1",
        // Glass card — mobile / tablet: viền trắng, nền trắng 50%, blur
        "rounded-2xl bg-card/60 shadow-[0_12px_40px_-12px_rgba(20,80,40,0.25)] ring ring-muted/10 backdrop-blur-xl",
        "dark:max-lg:border-white/80 dark:max-lg:bg-white/40"
      )}
    >
      <CardHeader className="space-y-1 px-5 text-center sm:px-6 md:px-8">
        {showLogo && (
          <Link
            to="/"
            className={cn("mx-auto hidden w-55 lg:block", logoClassName)}
          >
            <ClientOnly>
              <Suspense fallback={null}>
                <ResizeImage
                  src={logo || defaultLogo}
                  alt={`${siteConfig.name} Logo`}
                />
              </Suspense>
            </ClientOnly>
          </Link>
        )}
        {eyebrow && (
          <p className="hidden text-[0.7rem] font-semibold tracking-[0.08em] text-primary uppercase lg:block">
            {eyebrow}
          </p>
        )}
        <CardTitle className="text-xl font-bold text-brand-secondary sm:text-2xl lg:text-3xl lg:text-foreground lg:uppercase">
          <span className="lg:hidden">{displayTitle}</span>
          <span className="hidden lg:inline">{title}</span>
        </CardTitle>
        {(displayDescription || description) && (
          <CardDescription className="mb-2 text-sm text-muted-foreground lg:mb-6">
            <span className="lg:hidden">{displayDescription}</span>
            <span className="hidden lg:inline">{description}</span>
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="p-5 sm:px-6 md:px-8">
        {children}

        <Separator className="my-6 hidden lg:block" />

        <div className="hidden items-center justify-between text-xs text-muted-foreground lg:flex">
          <span>© {siteConfig.copyright.name}</span>
        </div>
      </CardContent>

      {!!footer && (
        <CardFooter className="flex-col gap-1 px-4 md:px-8">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
