import { createFileRoute } from "@tanstack/react-router"

import { AppRadioGroupShowcase } from "./-components/dev/app-radio-group-showcase"

export const Route = createFileRoute("/_dev/ui-kit/radio-group")({
  component: UiKitRadioGroupPage,
})

function UiKitRadioGroupPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">AppRadioGroup</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Chọn một-trong-nhiều dùng chung — <code className="text-xs">@/components/data-entry</code>.
          Mọi demo bên dưới chạy thật: bấm, dùng Tab và phím mũi tên để thử.
        </p>
      </header>
      <AppRadioGroupShowcase />
    </div>
  )
}
