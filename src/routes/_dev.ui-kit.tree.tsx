import { createFileRoute } from "@tanstack/react-router"

import { AppTreeShowcase } from "./-components/dev/app-tree-showcase"

export const Route = createFileRoute("/_dev/ui-kit/tree")({
  component: UiKitTreePage,
})

function UiKitTreePage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">AppTree</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Cây phân cấp dùng chung — <code className="text-xs">@/components/data-display</code>.
          Mọi demo bên dưới chạy thật: bấm, dùng phím mũi tên, Enter, Space và gõ vào ô tìm kiếm để thử.
        </p>
      </header>
      <AppTreeShowcase />
    </div>
  )
}
