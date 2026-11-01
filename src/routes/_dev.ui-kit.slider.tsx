import { createFileRoute } from "@tanstack/react-router"

import { AppSliderShowcase } from "./-components/dev/app-slider-showcase"

export const Route = createFileRoute("/_dev/ui-kit/slider")({
  component: UiKitSliderPage,
})

function UiKitSliderPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">AppSlider</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Thanh trượt dùng chung —{" "}
          <code className="text-xs">@/components/data-entry</code>. Mọi demo bên
          dưới chạy thật: kéo, bấm vào thanh, dùng Tab và phím mũi tên để thử.
        </p>
      </header>
      <AppSliderShowcase />
    </div>
  )
}
