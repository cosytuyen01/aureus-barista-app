import { Spinner } from "@/components/ui/spinner"
import { APP_LOGO } from "@/config/assets"
import { siteConfig } from "@/config/site"
import { m } from "@/lib/i18n"

interface LoadingOverlayProps {
  loading: boolean
  text?: string
  showLogo?: boolean
}

const OverlaySpin = ({
  loading,
  showLogo = false,
  text = m["common.loading"](),
}: LoadingOverlayProps) => {
  if (!loading) return null
  return (
    <div className="absolute inset-0 z-100 flex flex-col items-center justify-center rounded-md bg-background/80">
      {showLogo && (
        <div className="mx-auto mb-4 w-16">
          <img src={APP_LOGO.icon} alt={siteConfig.name} className="size-16" />
        </div>
      )}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner />
        <span className="select-none">{text}</span>
      </div>
    </div>
  )
}

export default OverlaySpin
