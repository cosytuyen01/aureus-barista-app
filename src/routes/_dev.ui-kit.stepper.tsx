import { createFileRoute } from "@tanstack/react-router"

import { AppStepperShowcase } from "./-components/dev/app-stepper-showcase"

export const Route = createFileRoute("/_dev/ui-kit/stepper")({
  component: UiKitStepperPage,
})

function UiKitStepperPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">AppStepper</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Wizard nhiều bước dùng chung — <code className="text-xs">@/components/data-display</code>.
          Mọi demo bên dưới chạy thật, bấm và dùng phím mũi tên để thử.
        </p>
      </header>
      <AppStepperShowcase />
    </div>
  )
}
