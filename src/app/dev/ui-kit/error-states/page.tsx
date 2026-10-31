import { QueryErrorStateShowcase } from "./query-error-state-showcase"

export default function UiKitErrorStatesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Trạng thái lỗi</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          <code className="text-xs">QueryErrorState</code> /{" "}
          <code className="text-xs">ScreenQueryError</code> —{" "}
          <code className="text-xs">@/components/feedback</code>. Câu chữ chọn theo loại lỗi;
          production không bao giờ hiện message thô của máy chủ, chỉ hiện mã tham chiếu nếu có.
        </p>
      </header>
      <QueryErrorStateShowcase />
    </div>
  )
}
