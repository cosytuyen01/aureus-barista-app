"use client"

/**
 * Showcase cho `@/components/data-entry/app-radio-group` — phủ 17 mẫu reui
 * (`src/components/examples/c-radio-group-*.tsx` + mẫu 2 disabled) cộng các
 * kịch bản demo gốc không có: controlled bỏ chọn, react-hook-form + zod, gửi
 * form native, disabled cả nhóm và danh sách rỗng.
 */

import { useState, type FormEvent } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import {
  ChartHistogramIcon,
  ContainerTruck01Icon,
  Mail01Icon,
  Message02Icon,
  PackageIcon,
  PlusSignIcon,
  ShoppingBasket01Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons"

import { AppRadioGroup, type AppRadioOption } from "@/components/data-entry"
import { Badge } from "@/components/reui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

import { DemoRow } from "../_components/demo-row"

const DELIVERY_METHODS = ["in-person", "online", "phone"] as const
type DeliveryMethod = (typeof DELIVERY_METHODS)[number]

const DELIVERY_OPTIONS: AppRadioOption<DeliveryMethod>[] = [
  { value: "in-person", label: "Giao trực tiếp" },
  { value: "online", label: "Giao trực tuyến" },
  { value: "phone", label: "Giao qua điện thoại" },
]

const DELIVERY_WITH_DESCRIPTION: AppRadioOption<DeliveryMethod>[] = [
  { value: "in-person", label: "Giao trực tiếp", description: "Khách nhận tại quầy." },
  { value: "online", label: "Giao trực tuyến", description: "Đặt và theo dõi trên website." },
  { value: "phone", label: "Giao qua điện thoại", description: "Xác nhận qua đường dây nóng." },
]

const PLANS: AppRadioOption[] = [
  { value: "basic", label: "Cơ bản", trailing: "299.000 ₫/tháng", description: "Đủ tính năng cho nhóm nhỏ." },
  { value: "team", label: "Nhóm", trailing: "799.000 ₫/tháng", description: "Có phân quyền và báo cáo." },
  { value: "business", label: "Doanh nghiệp", trailing: "1.499.000 ₫/tháng", description: "Đầy đủ tính năng, hỗ trợ ưu tiên." },
]

const CHANNELS: AppRadioOption[] = [
  { value: "email", label: "Email", icon: Mail01Icon },
  { value: "sms", label: "SMS", icon: SmartPhone01Icon },
  { value: "chat", label: "Chat", icon: Message02Icon },
]

const MODULES: AppRadioOption[] = [
  { value: "sales", label: "Bán hàng", description: "Đơn hàng và khách hàng", icon: ShoppingBasket01Icon },
  { value: "inventory", label: "Kho", description: "Tồn kho và sản phẩm", icon: PackageIcon },
  { value: "delivery", label: "Vận chuyển", description: "Đơn vị giao nhận", icon: ContainerTruck01Icon },
  { value: "reports", label: "Báo cáo", description: "Thống kê và số liệu", icon: ChartHistogramIcon },
]

function BankLogo({ code }: { code: string }) {
  return <span className="text-[0.625rem] font-bold tracking-tight text-foreground">{code}</span>
}

const ACCOUNTS: AppRadioOption[] = [
  { value: "bank-a", label: "Ngân hàng A ••• 4242", description: "Tài khoản nhận tiền mặc định", media: <BankLogo code="A" /> },
  { value: "bank-b", label: "Ngân hàng B ••• 8888", description: "Chi nhánh Hà Nội", media: <BankLogo code="B" /> },
  { value: "new", label: "Thêm tài khoản mới", icon: PlusSignIcon },
]

const APPROVERS: AppRadioOption[] = [
  {
    value: "an",
    label: "Nguyễn Văn An",
    description: "Trưởng nhóm · Nhóm 3",
    media: (
      <Avatar>
        <AvatarFallback>NA</AvatarFallback>
      </Avatar>
    ),
  },
  {
    value: "binh",
    label: "Trần Thị Bình",
    description: "Ban quản trị",
    media: (
      <Avatar>
        <AvatarFallback>TB</AvatarFallback>
      </Avatar>
    ),
  },
]

const deliverySchema = z.object({
  method: z.enum(DELIVERY_METHODS, { error: "Chọn một phương thức giao hàng" }),
})
type DeliveryForm = z.infer<typeof deliverySchema>

function ControlledDemo() {
  const [method, setMethod] = useState<DeliveryMethod | null>(null)

  return (
    <div className="space-y-3">
      <AppRadioGroup
        options={DELIVERY_OPTIONS}
        value={method}
        onValueChange={setMethod}
        aria-label="Phương thức giao hàng"
      />
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setMethod(null)} disabled={method === null}>
          Bỏ chọn
        </Button>
        <p className="font-mono text-[0.6875rem] text-muted-foreground">
          method: {method === null ? "null" : `"${method}"`}
        </p>
      </div>
    </div>
  )
}

function ReactHookFormDemo() {
  const form = useForm<DeliveryForm>({ resolver: zodResolver(deliverySchema) })

  const submit = form.handleSubmit((data) => {
    toast.success("Đã lưu lựa chọn", { description: `Phương thức: ${data.method}` })
  })

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-4">
      <Controller
        control={form.control}
        name="method"
        render={({ field, fieldState }) => (
          <AppRadioGroup
            options={DELIVERY_WITH_DESCRIPTION}
            value={field.value ?? null}
            onValueChange={field.onChange}
            name={field.name}
            label="Phương thức giao hàng"
            required
            error={fieldState.error?.message}
          />
        )}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Lưu
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => form.reset()}>
          Đặt lại
        </Button>
      </div>
    </form>
  )
}

function NativeFormDemo() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [error, setError] = useState<string>()

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get("payment")
    if (typeof value !== "string" || !value) {
      setError("Chọn hình thức thanh toán")
      setSubmitted(null)
      return
    }
    setError(undefined)
    setSubmitted(value)
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <AppRadioGroup
        name="payment"
        variant="card"
        columns={3}
        label="Phương thức thanh toán"
        error={error}
        onValueChange={() => setError(undefined)}
        options={[
          { value: "transfer", label: "Chuyển khoản", description: "Về tài khoản đã đăng ký" },
          { value: "cash", label: "Tiền mặt", description: "Thanh toán tại quầy" },
          { value: "wallet", label: "Ví nội bộ", description: "Cộng vào số dư nội bộ" },
        ]}
      />
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">
          Gửi
        </Button>
        {submitted && (
          <p className="font-mono text-[0.6875rem] text-muted-foreground">
            FormData.get(&quot;payment&quot;) = &quot;{submitted}&quot;
          </p>
        )}
      </div>
    </form>
  )
}

const PROPS: Array<[string, string, string]> = [
  ["options", "AppRadioOption<V>[]", "value, label, description, icon, media, badge, hint, trailing, disabled, tone"],
  ["value / defaultValue", "V | null / V", "null = controlled nhưng chưa chọn; undefined = uncontrolled"],
  ["onValueChange", "(value: V) => void", "V suy ra từ options — union literal, không cần ép kiểu"],
  ["variant", "list · card · group · tile", "Mặc định list"],
  ["orientation", "vertical · horizontal", "Chỉ cho list; horizontal tự xuống dòng"],
  ["indicator", "start · end", "Vị trí radio cho card / group"],
  ["columns", "1 · 2 · 3", "Số cột tối đa cho card / tile, tự giảm theo container"],
  ["label / description", "ReactNode", "Tiêu đề nhóm; radiogroup trỏ aria-labelledby / aria-describedby vào đây"],
  ["error / invalid", "ReactNode / boolean", "error có giá trị ⇒ invalid + thông báo dưới nhóm"],
  ["required / disabled / name", "boolean / boolean / string", "name ⇒ có input ẩn, gửi được form native"],
  ["emptyText", "ReactNode", "Hiện khi options rỗng"],
  ["optionClassName", "string", "Thêm class cho từng lựa chọn"],
]

export function AppRadioGroupShowcase() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-base font-semibold tracking-tight">Danh sách</h2>
        <div>
          <DemoRow
            title="Cơ bản"
            source="c-radio-group-1"
            hint="Radio + nhãn, xếp dọc. Bấm vào nhãn cũng chọn được; dùng phím mũi tên để chuyển."
            code={`<AppRadioGroup options={options} defaultValue="online" />`}
          >
            <AppRadioGroup options={DELIVERY_OPTIONS} defaultValue="online" aria-label="Phương thức giao hàng" />
          </DemoRow>

          <DemoRow
            title="Có mô tả"
            source="c-radio-group-3"
            hint="Mô tả nằm dưới nhãn và được gắn vào radio bằng aria-describedby."
            code={`options[i].description = "…"`}
          >
            <AppRadioGroup options={DELIVERY_WITH_DESCRIPTION} defaultValue="in-person" aria-label="Phương thức giao hàng" />
          </DemoRow>

          <DemoRow
            title="Một lựa chọn bị vô hiệu hoá"
            source="c-radio-group-2"
            hint="Phím mũi tên tự bỏ qua lựa chọn disabled."
            code={`{ value: "phone", label: "…", disabled: true }`}
          >
            <AppRadioGroup
              options={DELIVERY_OPTIONS.map((option) =>
                option.value === "phone" ? { ...option, disabled: true } : option
              )}
              defaultValue="in-person"
              aria-label="Phương thức giao hàng"
            />
          </DemoRow>

          <DemoRow
            title="Lỗi"
            source="c-radio-group-4"
            hint="error có giá trị ⇒ radio viền đỏ, nhãn đỏ, thông báo role=alert dưới nhóm."
            code={`<AppRadioGroup error="Chọn kênh nhận thông báo" />`}
          >
            <AppRadioGroup
              options={[
                { value: "email", label: "Chỉ email" },
                { value: "sms", label: "Chỉ SMS" },
              ]}
              label="Kênh nhận kết quả xử lý"
              error="Chọn kênh nhận thông báo"
            />
          </DemoRow>

          <DemoRow
            title="Màu theo ý nghĩa"
            source="c-radio-group-5"
            hint="tone dùng token màu của hệ thống (success / warning / destructive / info), không hardcode màu."
            code={`{ value: "pass", label: "Đạt", tone: "success" }`}
          >
            <AppRadioGroup
              label="Kết quả xử lý"
              defaultValue="pass"
              options={[
                { value: "pass", label: "Đạt", tone: "success" },
                { value: "review", label: "Cần xem lại", tone: "warning" },
                { value: "fail", label: "Không đạt", tone: "destructive" },
              ]}
            />
          </DemoRow>

          <DemoRow
            title="Có tiêu đề nhóm"
            source="c-radio-group-6"
            hint="label + description cho cả nhóm; required thêm dấu * và aria-required."
            code={`<AppRadioGroup label="…" description="…" required />`}
          >
            <AppRadioGroup
              label="Tần suất đồng bộ nhật ký"
              description="Áp dụng cho thiết bị của người dùng khi có mạng."
              required
              defaultValue="daily"
              options={[
                { value: "hourly", label: "Mỗi giờ" },
                { value: "daily", label: "Mỗi ngày" },
                { value: "manual", label: "Thủ công" },
              ]}
            />
          </DemoRow>

          <DemoRow
            title="Hàng ngang"
            source="c-radio-group-16"
            hint="orientation='horizontal': tự xuống dòng khi hẹp, phím trái/phải để chuyển."
            code={`<AppRadioGroup orientation="horizontal" />`}
          >
            <AppRadioGroup
              orientation="horizontal"
              defaultValue="member"
              aria-label="Vai trò"
              options={[
                { value: "member", label: "Thành viên" },
                { value: "leader", label: "Trưởng nhóm" },
                { value: "board", label: "Ban quản trị" },
              ]}
            />
          </DemoRow>

          <DemoRow
            title="Tooltip giải thích"
            source="c-radio-group-14"
            hint="hint hiện icon dấu hỏi; focus bằng Tab cũng mở tooltip."
            code={`{ value: "public", label: "Công khai", hint: "…" }`}
          >
            <AppRadioGroup
              defaultValue="public"
              aria-label="Phạm vi hiển thị nhật ký"
              options={[
                { value: "public", label: "Công khai", hint: "Mọi thành viên trong tổ chức đều xem được." },
                { value: "team", label: "Nội bộ nhóm", hint: "Chỉ thành viên cùng nhóm và ban quản trị." },
              ]}
            />
          </DemoRow>

          <DemoRow
            title="Badge"
            source="c-radio-group-15"
            hint="badge nhận ReactNode — đặt cạnh nhãn, không ảnh hưởng tên đọc của radio."
            code={`{ label: "Ổn định", badge: <Badge>Khuyên dùng</Badge> }`}
          >
            <AppRadioGroup
              defaultValue="stable"
              aria-label="Kênh cập nhật ứng dụng"
              options={[
                {
                  value: "stable",
                  label: "Ổn định",
                  badge: (
                    <Badge size="sm" variant="secondary" radius="full">
                      Khuyên dùng
                    </Badge>
                  ),
                },
                {
                  value: "beta",
                  label: "Thử nghiệm",
                  badge: (
                    <Badge size="sm" variant="primary-light" radius="full">
                      Mới
                    </Badge>
                  ),
                },
                { value: "canary", label: "Canary" },
              ]}
            />
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Thẻ, khung và ô</h2>
        <div>
          <DemoRow
            title="Card, radio bên phải"
            source="c-radio-group-7"
            hint="Cả thẻ bấm được; thẻ đang chọn có nền nhạt, focus bàn phím có viền."
            code={`<AppRadioGroup variant="card" indicator="end" />`}
          >
            <div className="max-w-sm">
              <AppRadioGroup
                variant="card"
                indicator="end"
                defaultValue="machine"
                aria-label="Phương thức giao hàng"
                options={DELIVERY_WITH_DESCRIPTION}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Card có avatar"
            source="c-radio-group-12"
            hint="media đặt trước nội dung — avatar, logo, ảnh nhỏ."
            code={`{ label: "Nguyễn Văn An", media: <Avatar>…</Avatar> }`}
          >
            <div className="max-w-sm">
              <AppRadioGroup
                variant="card"
                indicator="end"
                defaultValue="an"
                label="Người duyệt cấp tổ"
                options={APPROVERS}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Card có giá"
            source="c-radio-group-17"
            hint="trailing nằm sát phải dòng tiêu đề — giá, số lượng."
            code={`{ label: "Cơ bản", trailing: "299.000 ₫/tháng" }`}
          >
            <div className="max-w-sm">
              <AppRadioGroup variant="card" defaultValue="basic" label="Gói dịch vụ" options={PLANS} />
            </div>
          </DemoRow>

          <DemoRow
            title="Group trong khung"
            source="c-radio-group-8"
            hint="Chung một khung, vạch chia giữa các dòng; dòng đang chọn có nền nhạt."
            code={`<AppRadioGroup variant="group" />`}
          >
            <div className="max-w-sm">
              <AppRadioGroup
                variant="group"
                defaultValue="machine"
                aria-label="Phương thức giao hàng"
                options={DELIVERY_OPTIONS}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Group có icon, radio bên phải"
            source="c-radio-group-9"
            hint="icon đứng trước nhãn, radio dồn sang phải."
            code={`<AppRadioGroup variant="group" indicator="end" />`}
          >
            <div className="max-w-sm">
              <AppRadioGroup
                variant="group"
                indicator="end"
                defaultValue="chat"
                aria-label="Kênh liên hệ"
                options={CHANNELS}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Group có tiêu đề"
            source="c-radio-group-10"
            hint="label của group nằm trong header của khung (Frame), đúng mẫu 10."
            code={`<AppRadioGroup variant="group" label="Ngôn ngữ tem truy xuất" />`}
          >
            <div className="max-w-sm">
              <AppRadioGroup
                variant="group"
                label="Ngôn ngữ tem truy xuất"
                description="Dùng cho mã QR in trên bao bì."
                defaultValue="vi"
                options={[
                  { value: "vi", label: "Tiếng Việt" },
                  { value: "en", label: "English" },
                  { value: "zh", label: "中文" },
                ]}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Tile lưới"
            source="c-radio-group-11"
            hint="Ô có icon trong hộp, radio góc trên; 2 cột, tự về 1 cột khi container hẹp."
            code={`<AppRadioGroup variant="tile" columns={2} />`}
          >
            <div className="max-w-lg">
              <AppRadioGroup variant="tile" defaultValue="sales" aria-label="Phân hệ" options={MODULES} />
            </div>
          </DemoRow>

          <DemoRow
            title="Tile có logo"
            source="c-radio-group-13"
            hint="media thay icon trong hộp — logo ngân hàng, thẻ. Lựa chọn 'Thêm mới' chỉ cần icon."
            code={`<AppRadioGroup variant="tile" columns={1} />`}
          >
            <div className="max-w-xs">
              <AppRadioGroup
                variant="tile"
                columns={1}
                defaultValue="bank-a"
                label="Tài khoản nhận tiền"
                options={ACCOUNTS}
              />
            </div>
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Logic</h2>
        <div>
          <DemoRow
            title="Controlled + bỏ chọn"
            hint="value={null} giữ chế độ controlled nhưng không chọn gì. Kiểu của value suy ra từ options."
            code={`const [method, setMethod] = useState<DeliveryMethod | null>(null)\n<AppRadioGroup value={method} onValueChange={setMethod} />`}
          >
            <ControlledDemo />
          </DemoRow>

          <DemoRow
            title="react-hook-form + zod"
            hint="Bấm Lưu khi chưa chọn để thấy lỗi từ schema; chọn xong lỗi tự mất."
            code={`<Controller name="method" render={({ field, fieldState }) => (\n  <AppRadioGroup value={field.value ?? null}\n    onValueChange={field.onChange}\n    error={fieldState.error?.message} />\n)} />`}
          >
            <ReactHookFormDemo />
          </DemoRow>

          <DemoRow
            title="Form native"
            hint="Có name ⇒ Radix render input ẩn, giá trị đi theo FormData như input thường."
            code={`<form><AppRadioGroup name="payment" /></form>`}
          >
            <NativeFormDemo />
          </DemoRow>

          <DemoRow
            title="Vô hiệu hoá cả nhóm"
            hint="disabled ở nhóm khoá mọi lựa chọn, kể cả bấm thẻ."
            code={`<AppRadioGroup disabled />`}
          >
            <div className="max-w-sm">
              <AppRadioGroup variant="card" disabled defaultValue="team" label="Gói dịch vụ" options={PLANS} />
            </div>
          </DemoRow>

          <DemoRow
            title="Danh sách rỗng"
            hint="options rỗng (API chưa trả danh mục) ⇒ hiện emptyText thay vì một nhóm trống."
            code={`<AppRadioGroup options={[]} label="Danh mục" />`}
          >
            <AppRadioGroup options={[]} label="Danh mục" />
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
