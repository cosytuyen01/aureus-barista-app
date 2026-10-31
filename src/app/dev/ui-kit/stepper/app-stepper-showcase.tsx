"use client"

/**
 * Showcase cho `@/components/data-display/app-stepper` — phủ 13 demo gốc
 * (`src/components/examples/c-stepper-*.tsx`) cộng các kịch bản logic demo gốc
 * không có: guard async + linear, guard ném lỗi, trạng thái thủ công, slot điều
 * khiển tự dựng, keepMounted và thu gọn theo container.
 */

import { useId, useState, type ReactNode } from "react"
import { toast } from "sonner"
import {
  Location01Icon,
  SquareLock01Icon,
  UserSquareIcon,
} from "@hugeicons/core-free-icons"

import { AppStepper, type AppStepperStep } from "@/components/data-display"
import { Badge } from "@/components/reui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

import { DemoRow } from "../_components/demo-row"

function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border px-4 py-7 text-center text-xs leading-5 text-muted-foreground">
      {children}
    </div>
  )
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

const withContent = (steps: AppStepperStep[]): AppStepperStep[] =>
  steps.map((step, index) => ({
    ...step,
    content: (
      <Placeholder>
        Nội dung bước {index + 1}
        {typeof step.title === "string" && ` — ${step.title}`}
      </Placeholder>
    ),
  }))

const REGISTRATION: AppStepperStep[] = [
  { title: "Chọn gói", description: "Gói dịch vụ đã đăng ký" },
  { title: "Thông tin", description: "Số lượng, hạn dùng" },
  { title: "Chứng từ", description: "Ảnh, tệp đính kèm" },
  { title: "Gửi duyệt", description: "Duyệt 4 cấp" },
]

const ONBOARDING: AppStepperStep[] = [
  { title: "Tài khoản", description: "Tên, email, liên hệ" },
  { title: "Công ty", description: "Vị trí, quy mô" },
  { title: "Xác nhận", description: "Rà soát và gửi đăng ký" },
]

const REGISTRATION_WITH_CONTENT = withContent(REGISTRATION)
const ONBOARDING_WITH_CONTENT = withContent(ONBOARDING)
const ONBOARDING_TITLES = withContent(
  ONBOARDING.map(({ title }) => ({ title }))
)

const ICON_STEPS: AppStepperStep[] = withContent([
  { title: "Tài khoản", icon: UserSquareIcon },
  { title: "Công ty", icon: Location01Icon },
  { title: "Xác thực OTP", icon: SquareLock01Icon },
])

const LONG_FLOW: AppStepperStep[] = [
  { title: "Đăng ký" },
  { title: "Kích hoạt" },
  { title: "Thanh toán" },
  { title: "Đóng gói" },
  { title: "Bàn giao" },
]

function ControlledDemo() {
  const [step, setStep] = useState(2)

  return (
    <div className="space-y-3">
      <AppStepper
        steps={REGISTRATION_WITH_CONTENT}
        variant="indicator"
        value={step}
        onValueChange={setStep}
        controls="buttons"
        completedTone="success"
        showCompletedIcon={false}
      />
      <p className="font-mono text-[0.6875rem] text-muted-foreground">
        parent state: step = {step}
      </p>
    </div>
  )
}

function ValidatedWizardDemo() {
  const inputId = useId()
  const [runKey, setRunKey] = useState(0)
  const [step, setStep] = useState(1)
  const [code, setCode] = useState("")
  const [confirmed, setConfirmed] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<number, boolean>>>({})

  const reset = () => {
    setStep(1)
    setCode("")
    setConfirmed(false)
    setErrors({})
    setRunKey((key) => key + 1)
  }

  const validate = async (current: number) => {
    await delay(700)
    const ok =
      current === 1
        ? /^RG-\d{3,}$/i.test(code.trim())
        : current === 2
          ? confirmed
          : true
    setErrors((prev) => ({ ...prev, [current]: !ok }))
    if (!ok) {
      toast.error(
        current === 1
          ? "Mã đăng ký phải có dạng RG-001"
          : "Cần xác nhận thông tin trước khi tiếp tục"
      )
    }
    return ok
  }

  const steps: AppStepperStep[] = [
    {
      title: "Chọn gói",
      error: errors[1],
      content: (
        <div className="grid max-w-xs gap-1.5">
          <Label htmlFor={inputId}>Mã đăng ký</Label>
          <Input
            id={inputId}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="RG-001"
            aria-invalid={errors[1] || undefined}
          />
        </div>
      ),
    },
    {
      title: "Thông tin",
      error: errors[2],
      content: (
        <Label className="flex items-center gap-2 font-normal">
          <Checkbox
            checked={confirmed}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
            aria-invalid={errors[2] || undefined}
          />
          Tôi xác nhận thông tin đã khai là chính xác
        </Label>
      ),
    },
    {
      title: "Gửi duyệt",
      content: (
        <Placeholder>
          Mã {code.trim().toUpperCase() || "—"} · 1.250 lượt · chờ duyệt cấp 1
        </Placeholder>
      ),
    },
  ]

  return (
    <div className="space-y-3">
      <AppStepper
        key={runKey}
        steps={steps}
        value={step}
        onValueChange={setStep}
        linear
        controls="buttons"
        completedTone="success"
        beforeNext={validate}
        onComplete={async () => {
          await delay(900)
          toast.success("Đã gửi đăng ký", {
            description: `Mã ${code.trim().toUpperCase()} đang chờ duyệt cấp 1.`,
          })
        }}
      />
      <Button variant="ghost" size="sm" onClick={reset}>
        Làm lại từ đầu
      </Button>
    </div>
  )
}

function KeepMountedDemo() {
  const [keep, setKeep] = useState(true)
  const steps: AppStepperStep[] = [1, 2, 3].map((n) => ({
    title: `Ghi chú ${n}`,
    content: (
      <Input
        placeholder={`Gõ gì đó ở bước ${n} rồi chuyển bước`}
        className="max-w-xs"
      />
    ),
  }))

  return (
    <div className="space-y-4">
      <Label className="flex w-fit items-center gap-2 font-mono text-xs font-normal">
        <Switch size="sm" checked={keep} onCheckedChange={setKeep} />
        keepMounted={String(keep)}
      </Label>
      <AppStepper
        key={String(keep)}
        steps={steps}
        keepMounted={keep}
        controls="buttons"
      />
    </div>
  )
}

const PROPS: Array<[string, string, string]> = [
  ["steps", "AppStepperStep[]", "title, description, icon, badge, content, completed, disabled, loading, error, key"],
  ["value / defaultValue", "number (1-based)", "Controlled / uncontrolled, mặc định 1"],
  ["onValueChange", "(step) => void", "Chỉ bắn sau khi guard cho qua"],
  ["variant", "indicator · inline · stacked · centered · bar · progress", "Mặc định inline"],
  ["orientation", "horizontal · vertical", "Dọc chỉ nhận indicator / inline (ép ở type)"],
  ["marker", "number · dot", "Nội dung vòng tròn khi không có icon"],
  ["size", "sm · md · lg", "Vòng 20 / 24 / 32px"],
  ["completedTone", "primary · success", "Màu bước xong + đường nối"],
  ["showCompletedIcon", "boolean", "Tick khi xong; tắt để giữ số"],
  ["showSeparator", "boolean", "Đường nối giữa các bước"],
  ["showStepLabel / showStatus", "boolean", "Dòng 'Bước N' / badge trạng thái tự động"],
  ["linear", "boolean", "Chặn nhảy cóc qua bước chưa xong"],
  ["beforeNext", "(step) => boolean | Promise<boolean>", "Guard tiến tới; async ⇒ spinner + khoá điều hướng"],
  ["onComplete", "() => void | Promise<void>", "Bấm Hoàn tất ở bước cuối"],
  ["onError", "(error, step) => void", "Lỗi ném từ guard / onComplete"],
  ["controls", "none · buttons · compact", "Cụm điều khiển dựng sẵn"],
  ["renderControls", "(api) => ReactNode", "Thay cụm điều khiển; api: step, total, isFirst, isLast, isPending, isFinished, canFinish, next, prev, goTo"],
  ["labels", "{ back, next, finish }", "Ghi đè nhãn i18n mặc định"],
  ["keepMounted", "boolean", "Giữ DOM các bước ẩn"],
  ["readOnly", "boolean", "Chỉ xem tiến trình: không bấm/Tab được, list + aria-current, bỏ qua controls"],
]

export function AppStepperShowcase() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-base font-semibold tracking-tight">Bố cục</h2>
        <div>
          <DemoRow
            title="Chỉ indicator"
            source="c-stepper-2"
            hint="Vòng số + đường nối, không nhãn. Tiêu đề vẫn được dùng làm aria-label cho từng bước."
            code={`<AppStepper steps={steps} variant="indicator"\n  completedTone="success" showCompletedIcon={false} />`}
          >
            <AppStepper
              steps={REGISTRATION_WITH_CONTENT}
              variant="indicator"
              defaultValue={2}
              completedTone="success"
              showCompletedIcon={false}
            />
          </DemoRow>

          <DemoRow
            title="Marker chấm + loading"
            source="c-stepper-3"
            hint="marker='dot': bước đang làm có chấm giữa, bước xong hiện tick. loading chỉ hiện khi bước đó active."
            code={`steps[1].loading = true\n<AppStepper variant="indicator" marker="dot" size="sm" />`}
          >
            <AppStepper
              steps={withContent([
                { title: "Chọn gói" },
                { title: "Đồng bộ", loading: true },
                { title: "Hoàn tất" },
              ])}
              variant="indicator"
              marker="dot"
              size="sm"
              defaultValue={2}
              completedTone="success"
            />
          </DemoRow>

          <DemoRow
            title="Stacked, không đường nối"
            source="c-stepper-6"
            hint="Indicator trên, tiêu đề dưới căn trái. Tắt đường nối khi các bước chỉ là mốc tham chiếu."
            code={`<AppStepper variant="stacked" showSeparator={false} />`}
          >
            <AppStepper
              steps={REGISTRATION.map(({ title }) => ({ title }))}
              variant="stacked"
              defaultValue={2}
              showSeparator={false}
            />
          </DemoRow>

          <DemoRow
            title="Icon + nhãn bước + badge trạng thái"
            source="c-stepper-7"
            hint="Icon riêng từng bước, dòng 'Bước N' và badge tự đổi theo trạng thái (đang làm / xong / chưa bắt đầu / lỗi / đang xử lý)."
            code={`steps[i].icon = UserSquareIcon\n<AppStepper variant="stacked" size="lg"\n  showStepLabel showStatus controls="buttons" />`}
          >
            <AppStepper
              steps={ICON_STEPS}
              variant="stacked"
              size="lg"
              defaultValue={2}
              showStepLabel
              showStatus
              completedTone="success"
              controls="buttons"
            />
          </DemoRow>

          <DemoRow
            title="Centered + mô tả"
            source="c-stepper-8"
            hint="Nhãn căn giữa dưới indicator. Container hẹp hơn 28rem thì mô tả tự ẩn (vẫn đọc được bằng screen reader)."
            code={`<AppStepper variant="centered" />`}
          >
            <AppStepper
              steps={ONBOARDING_WITH_CONTENT}
              variant="centered"
              defaultValue={2}
            />
          </DemoRow>

          <DemoRow
            title="Inline"
            source="c-stepper-9 · 10"
            hint="Indicator và nhãn cùng hàng, đường nối co giãn giữa các bước. Có hoặc không có mô tả."
            code={`<AppStepper steps={steps} /> // variant mặc định`}
          >
            <div className="space-y-8">
              <AppStepper steps={ONBOARDING_TITLES} defaultValue={2} />
              <AppStepper steps={ONBOARDING_WITH_CONTENT} defaultValue={2} />
            </div>
          </DemoRow>

          <DemoRow
            title="Thanh từng bước có nhãn"
            source="c-stepper-11"
            hint="Mỗi bước là một đoạn thanh, nhãn nằm dưới. Hợp với onboarding 3–5 bước."
            code={`<AppStepper variant="bar" />`}
          >
            <AppStepper
              steps={REGISTRATION.map(({ title }) => ({ title }))}
              variant="bar"
              defaultValue={2}
            />
          </DemoRow>

          <DemoRow
            title="Progress liền khối + counter"
            source="c-stepper-12"
            hint="Thanh tiến độ liền, link Quay lại ẩn ở bước đầu, counter 'N / tổng', nút Tiếp tục căn phải. Bấm từng đoạn để nhảy bước."
            code={`<AppStepper variant="progress" controls="compact" />`}
          >
            <AppStepper
              steps={REGISTRATION_WITH_CONTENT}
              variant="progress"
              controls="compact"
              onComplete={() => {
                toast.success("Đã gửi đăng ký")
              }}
            />
          </DemoRow>

          <DemoRow
            title="Dọc + mô tả"
            source="c-stepper-13"
            hint="Nav bên trái, nội dung bên phải; container hẹp hơn 28rem thì xếp chồng."
            code={`<AppStepper orientation="vertical" variant="inline" />`}
          >
            <AppStepper
              steps={ONBOARDING_WITH_CONTENT}
              orientation="vertical"
              variant="inline"
              defaultValue={2}
              completedTone="success"
            />
          </DemoRow>

          <DemoRow
            title="Dọc chỉ indicator + loading"
            source="c-stepper-14"
            hint="Bản dọc gọn nhất — thanh bên của sheet hoặc màn hình mobile."
            code={`<AppStepper orientation="vertical" variant="indicator" />`}
          >
            <AppStepper
              steps={withContent([
                { title: "Chọn gói" },
                { title: "Đồng bộ", loading: true },
                { title: "Hoàn tất" },
              ])}
              orientation="vertical"
              variant="indicator"
              defaultValue={2}
              completedTone="success"
            />
          </DemoRow>

          <DemoRow
            title="Dọc chỉ tiêu đề"
            source="c-stepper-15"
            hint="Không mô tả — khoảng cách giữa các bước vẫn giữ đều."
            code={`<AppStepper orientation="vertical" steps={titlesOnly} />`}
          >
            <AppStepper
              steps={ONBOARDING_TITLES}
              orientation="vertical"
              defaultValue={2}
              completedTone="success"
            />
          </DemoRow>

          <DemoRow
            title="Kích thước"
            hint="sm / md / lg đổi đường kính vòng, cỡ icon và cỡ tiêu đề; vị trí đường nối tự tính theo biến CSS."
            code={`<AppStepper size="sm" | "md" | "lg" />`}
          >
            <div className="space-y-6">
              {(["sm", "md", "lg"] as const).map((size) => (
                <AppStepper
                  key={size}
                  steps={ONBOARDING_TITLES}
                  size={size}
                  defaultValue={2}
                />
              ))}
            </div>
          </DemoRow>

          <DemoRow
            title="Thu gọn theo container"
            hint="Nhãn inline của bước chưa active tự ẩn khi container hẹp (ngưỡng tăng theo số bước). Đo theo container nên đặt trong sheet/dialog vẫn đúng."
          >
            <div className="space-y-6">
              <div className="max-w-xs rounded-md border border-dashed border-border p-3">
                <AppStepper steps={LONG_FLOW} defaultValue={3} />
              </div>
              <AppStepper steps={LONG_FLOW} defaultValue={3} />
            </div>
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Logic</h2>
        <div>
          <DemoRow
            title="Controlled + Trước/Sau"
            source="c-stepper-4"
            hint="Parent giữ value; onValueChange chỉ được gọi khi thực sự chuyển bước."
            code={`const [step, setStep] = useState(2)\n<AppStepper value={step} onValueChange={setStep}\n  controls="buttons" />`}
          >
            <ControlledDemo />
          </DemoRow>

          <DemoRow
            title="Linear + guard async + hoàn tất"
            hint="Nhập mã dạng RG-001 và tick xác nhận để qua bước. Guard chạy 700ms: spinner ở bước hiện tại, mọi điều hướng bị khoá. Sai ⇒ bước chuyển trạng thái lỗi. linear chặn bấm nhảy tới bước chưa qua."
            code={`<AppStepper linear controls="buttons"\n  beforeNext={async (step) => validate(step)}\n  onComplete={submit} />`}
          >
            <ValidatedWizardDemo />
          </DemoRow>

          <DemoRow
            title="Guard ném lỗi"
            hint="Lỗi ném từ beforeNext/onComplete được bắt, không chuyển bước, chuyển cho onError (không truyền thì ghi console)."
            code={`beforeNext={() => api.check()} // throws\nonError={(error, step) => toast.error(...)}`}
          >
            <AppStepper
              steps={ONBOARDING_WITH_CONTENT}
              controls="buttons"
              beforeNext={async () => {
                await delay(500)
                throw new Error("Máy chủ không phản hồi (504)")
              }}
              onError={(error, step) =>
                toast.error(`Không thể rời bước ${step}`, {
                  description: error instanceof Error ? error.message : undefined,
                })
              }
            />
          </DemoRow>

          <DemoRow
            title="Trạng thái đặt thủ công"
            hint="completed cho dữ liệu resume, error cho bước cần sửa, disabled cho bước chưa mở, badge cho nhãn phụ."
            code={`{ completed: true } · { error: true }\n{ disabled: true, badge: <Badge>Tuỳ chọn</Badge> }`}
          >
            <AppStepper
              steps={[
                { title: "Tài khoản", completed: true },
                { title: "Công ty", completed: true },
                { title: "Giấy tờ", error: true, description: "Thiếu ảnh chứng minh" },
                {
                  title: "Chứng nhận",
                  disabled: true,
                  badge: (
                    <Badge size="xs" variant="secondary">
                      Tuỳ chọn
                    </Badge>
                  ),
                },
                { title: "Gửi đăng ký" },
              ]}
              variant="stacked"
              defaultValue={3}
              showStatus
            />
          </DemoRow>

          <DemoRow
            title="Chỉ xem — tiến trình theo trạng thái"
            hint="readOnly cho trạng thái lấy từ dữ liệu (đơn đăng ký, yêu cầu…): value suy từ state, bước không bấm được, không vào thứ tự Tab, không có cụm điều khiển. Nhánh kết thúc sớm (hủy) dùng bước error."
            code={`<AppStepper readOnly variant="stacked" size="sm"\n  value={FLOW.indexOf(state) + 1} steps={steps} />`}
          >
            <div className="space-y-6">
              <AppStepper
                readOnly
                variant="stacked"
                size="sm"
                value={2}
                steps={[
                  { title: "Đăng ký", description: "21:33 06/10/2026" },
                  { title: "Gửi duyệt", description: "21:34 06/10/2026" },
                  { title: "Duyệt" },
                  { title: "Khóa hồ sơ" },
                ]}
              />
              <AppStepper
                readOnly
                variant="stacked"
                size="sm"
                value={2}
                steps={[
                  { title: "Đăng ký", description: "10:15 02/10/2026", completed: true },
                  { title: "Đã hủy", description: "11:30 02/10/2026", error: true },
                ]}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Cụm điều khiển tự dựng"
            hint="renderControls nhận api (next/prev/goTo trả Promise<boolean>) — thêm Lưu nháp hoặc đặt nút theo layout dialog."
            code={`renderControls={(api) => (\n  <Button onClick={() => void api.next()}>…</Button>\n)}`}
          >
            <AppStepper
              steps={withContent(REGISTRATION.slice(0, 3))}
              variant="bar"
              onComplete={() => {
                toast.success("Đã gửi đăng ký")
              }}
              renderControls={(api) => (
                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => toast.info("Đã lưu nháp")}
                  >
                    Lưu nháp
                  </Button>
                  <span className="ms-auto text-xs text-muted-foreground tabular-nums">
                    {api.step}/{api.total}
                  </span>
                  <Button
                    variant="outline"
                    size="lg"
                    disabled={api.isFirst || api.isPending}
                    onClick={api.prev}
                  >
                    Quay lại
                  </Button>
                  <Button
                    size="lg"
                    disabled={api.isPending || api.isFinished}
                    onClick={() => void api.next()}
                  >
                    {api.isLast ? "Gửi đăng ký" : "Tiếp"}
                  </Button>
                </div>
              )}
            />
          </DemoRow>

          <DemoRow
            title="keepMounted"
            hint="Bật: input không-controlled giữ giá trị khi đổi bước. Tắt: bước ẩn bị unmount, giá trị mất."
            code={`<AppStepper keepMounted />`}
          >
            <KeepMountedDemo />
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Props</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Prop</th>
                <th className="px-3 py-2 font-medium">Kiểu</th>
                <th className="px-3 py-2 font-medium">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PROPS.map(([name, type, note]) => (
                <tr key={name}>
                  <td className="px-3 py-2 font-mono whitespace-nowrap">{name}</td>
                  <td className="px-3 py-2 font-mono text-muted-foreground">{type}</td>
                  <td className="px-3 py-2 leading-5">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
