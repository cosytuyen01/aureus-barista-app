"use client"

/**
 * Showcase cho `@/components/data-entry/app-slider` — phủ 12 mẫu reui
 * (`src/components/examples/c-slider-*.tsx` + mẫu 2 disabled) cộng các kịch
 * bản demo gốc không có: ô nhập cho khoảng, onValueCommit, start/end content
 * và gửi form native.
 */

import { useState, type FormEvent } from "react"
import { DropletIcon, RainDropIcon } from "@hugeicons/core-free-icons"

import { AppSlider } from "@/components/data-entry"
import { AppHugeIcon } from "@/components/general"
import { Button } from "@/components/ui/button"

import { DemoRow } from "../_components/demo-row"

const percent = (v: number) => `${v}%`
const thousandVnd = (v: number) => `${v}k ₫`
const hour = (v: number) => `${String(v).padStart(2, "0")}:00`

const PROGRESS_STAGES = [
  { upTo: 25, label: "Mới bắt đầu" },
  { upTo: 55, label: "Đang thực hiện" },
  { upTo: 85, label: "Gần hoàn tất" },
  { upTo: 100, label: "Đã hoàn tất" },
] as const
const progressLabel = (v: number) =>
  PROGRESS_STAGES.find((stage) => v <= stage.upTo)?.label ??
  PROGRESS_STAGES[3].label

const QUALITY = [
  { emoji: "😡", label: "Rất kém" },
  { emoji: "🙁", label: "Kém" },
  { emoji: "😐", label: "Đạt" },
  { emoji: "🙂", label: "Tốt" },
  { emoji: "😍", label: "Rất tốt" },
] as const

const CONTRACT_MARKS = Array.from({ length: 13 }, (_, month) =>
  month % 2 === 0 ? month : { value: month }
)

function ControlledRangeDemo() {
  const [ph, setPh] = useState([5.5, 6.8])

  return (
    <div className="space-y-3">
      <AppSlider
        label="Khoảng giá trị phù hợp"
        value={ph}
        onValueChange={setPh}
        min={4}
        max={9}
        step={0.1}
        valueDisplay="text"
      />
      <p className="font-mono text-[0.6875rem] text-muted-foreground">
        parent state: [{ph.join(", ")}]
      </p>
    </div>
  )
}

function CommitDemo() {
  const [changes, setChanges] = useState(0)
  const [commits, setCommits] = useState<number[]>([])

  return (
    <div className="space-y-3">
      <AppSlider
        label="Mức áp dụng mỗi lần"
        defaultValue={40}
        max={120}
        step={5}
        valueDisplay="text"
        formatValue={(v) => `${v} lít`}
        onValueChange={() => setChanges((n) => n + 1)}
        onValueCommit={(v) => setCommits((list) => [v, ...list].slice(0, 3))}
      />
      <p className="font-mono text-[0.6875rem] leading-5 text-muted-foreground">
        onValueChange: {changes} lần · onValueCommit (gần nhất):{" "}
        {commits.length ? commits.join(", ") : "—"}
      </p>
    </div>
  )
}

function NativeFormDemo() {
  const [submitted, setSubmitted] = useState<string | null>(null)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSubmitted(
      JSON.stringify({
        level: data.get("level"),
        "budget[]": data.getAll("budget[]"),
      })
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <AppSlider
        name="level"
        label="Mức độ mục tiêu"
        defaultValue={55}
        valueDisplay="text"
        formatValue={percent}
      />
      <AppSlider
        name="budget"
        label="Khoảng ngân sách"
        defaultValue={[20, 45]}
        min={10}
        max={60}
        step={5}
        valueDisplay="text"
        formatValue={thousandVnd}
      />
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">
          Gửi
        </Button>
        {submitted && (
          <p className="font-mono text-[0.6875rem] break-all text-muted-foreground">
            {submitted}
          </p>
        )}
      </div>
    </form>
  )
}

const PROPS: Array<[string, string, string]> = [
  [
    "value / defaultValue",
    "number | number[]",
    "Truyền number ⇒ nhận number; truyền mảng ⇒ range / nhiều thumb",
  ],
  [
    "onValueChange / onValueCommit",
    "(value: T) => void",
    "Change bắn liên tục khi kéo; Commit bắn khi thả / nhập xong — chỗ gọi API",
  ],
  [
    "min / max / step",
    "number",
    "Mặc định 0 / 100 / 1; max ≤ min ⇒ slider khoá + console.error",
  ],
  [
    "minStepsBetweenThumbs",
    "number",
    "Khoảng cách tối thiểu giữa các thumb (tính theo step)",
  ],
  [
    "orientation",
    "horizontal · vertical",
    "Dọc không nhận marks / tooltip / input / start-end (ép ở type)",
  ],
  [
    "label / description",
    "ReactNode",
    "Thumb trỏ aria-labelledby / aria-describedby vào đây",
  ],
  [
    "valueDisplay",
    "none · text · tooltip · input",
    "Cách hiện giá trị; mặc định none",
  ],
  [
    "formatValue",
    "(value: number) => ReactNode",
    "Định dạng cho text, tooltip, nhãn mark; trả chuỗi ⇒ dùng làm aria-valuetext",
  ],
  ["unit", "ReactNode", "Hậu tố sau ô nhập"],
  [
    "marks / showTicks",
    "(number | { value, label? })[] / boolean",
    "Số ⇒ vạch có nhãn; object không label ⇒ chỉ vạch. Đặt đúng tâm thumb",
  ],
  ["trackGradient", "string (CSS gradient)", "Thay nền track, ẩn phần tô"],
  [
    "startContent / endContent",
    "ReactNode | (value: T) => ReactNode",
    "Nội dung hai bên thanh — icon, emoji",
  ],
  [
    "disabled / name",
    "boolean / string",
    "name ⇒ input ẩn cho form native (range: name[])",
  ],
]

export function AppSliderShowcase() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-base font-semibold tracking-tight">Cơ bản</h2>
        <div>
          <DemoRow
            title="Một giá trị"
            source="c-slider-1"
            hint="Kéo, bấm vào thanh, hoặc focus rồi dùng phím mũi tên / PageUp / Home / End."
            code={`<AppSlider label="Mức độ mục tiêu" defaultValue={50}\n  valueDisplay="text" formatValue={(v) => \`\${v}%\`} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Mức độ mục tiêu"
                defaultValue={50}
                valueDisplay="text"
                formatValue={percent}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Vô hiệu hoá"
            source="c-slider-2"
            hint="disabled khoá cả kéo lẫn bàn phím."
            code={`<AppSlider disabled />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Mức độ mục tiêu"
                defaultValue={50}
                valueDisplay="text"
                formatValue={percent}
                disabled
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Khoảng"
            source="c-slider-6"
            hint="Truyền mảng 2 phần tử ⇒ 2 thumb; screen reader đọc 'giá trị bắt đầu' / 'giá trị kết thúc'."
            code={`<AppSlider defaultValue={[20, 45]} min={10} max={60} step={5} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Khoảng ngân sách"
                defaultValue={[20, 45]}
                min={10}
                max={60}
                step={5}
                valueDisplay="text"
                formatValue={thousandVnd}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Nhiều thumb"
            source="c-slider-3"
            hint="3 ngưỡng cảnh báo trên cùng một thanh; minStepsBetweenThumbs giữ khoảng cách tối thiểu."
            code={`<AppSlider defaultValue={[10, 40, 80]} step={10}\n  minStepsBetweenThumbs={1} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Ngưỡng cảnh báo"
                defaultValue={[10, 40, 80]}
                step={10}
                minStepsBetweenThumbs={1}
                valueDisplay="text"
                formatValue={percent}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Dọc"
            source="c-slider-4"
            hint="orientation='vertical'; chiều cao lấy từ className (mặc định h-40)."
            code={`<AppSlider orientation="vertical" className="h-44" />`}
          >
            <div className="flex items-end gap-12">
              <AppSlider
                orientation="vertical"
                label="Mực nước"
                defaultValue={60}
                valueDisplay="text"
                formatValue={(v) => `${v} cm`}
                className="h-44"
              />
              <AppSlider
                orientation="vertical"
                label="Nhiệt độ môi trường"
                defaultValue={[4, 12]}
                min={0}
                max={25}
                valueDisplay="text"
                formatValue={(v) => `${v}°C`}
                className="h-44"
              />
            </div>
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">
          Hiển thị giá trị
        </h2>
        <div>
          <DemoRow
            title="Controlled, số thập phân"
            source="c-slider-5"
            hint="step 0.1 ⇒ tự hiển thị 1 chữ số thập phân theo locale (5,5 ở VI)."
            code={`const [ph, setPh] = useState([5.5, 6.8])\n<AppSlider value={ph} onValueChange={setPh}\n  min={4} max={9} step={0.1} valueDisplay="text" />`}
          >
            <div className="max-w-sm">
              <ControlledRangeDemo />
            </div>
          </DemoRow>

          <DemoRow
            title="Ô nhập đồng bộ"
            source="c-slider-7"
            hint="Gõ rồi Enter hoặc rời ô để áp dụng; Esc huỷ; ↑/↓ tăng giảm theo step. Giá trị ngoài khoảng tự kẹp lại."
            code={`<AppSlider valueDisplay="input" unit="%" />`}
          >
            <div className="max-w-sm space-y-6">
              <AppSlider
                label="Tỷ lệ phân bổ"
                defaultValue={50}
                valueDisplay="input"
                unit="%"
              />
              <AppSlider
                label="Diện tích"
                defaultValue={[1.5, 4]}
                min={0.5}
                max={10}
                step={0.5}
                minStepsBetweenThumbs={1}
                valueDisplay="input"
                unit="ha"
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Tooltip trên thumb"
            source="c-slider-11"
            hint="Bong bóng bám đúng tâm thumb kể cả ở hai đầu thanh."
            code={`<AppSlider valueDisplay="tooltip" formatValue={hour} />`}
          >
            <div className="max-w-sm space-y-6">
              <AppSlider
                label="Tỷ lệ hao hụt cho phép"
                defaultValue={6}
                max={20}
                valueDisplay="tooltip"
                formatValue={percent}
              />
              <AppSlider
                label="Khoảng thời gian"
                defaultValue={[5, 10]}
                min={4}
                max={18}
                minStepsBetweenThumbs={1}
                valueDisplay="tooltip"
                formatValue={hour}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Track gradient + mô tả theo giá trị"
            source="c-slider-8"
            hint="trackGradient thay nền track; formatValue trả cả số lẫn nhãn giai đoạn."
            code={`<AppSlider trackGradient="linear-gradient(to right, …)"\n  formatValue={(v) => \`\${v}% · \${progressLabel(v)}\`} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Mức độ hoàn thành"
                defaultValue={70}
                step={5}
                valueDisplay="text"
                formatValue={(v) => `${v}% · ${progressLabel(v)}`}
                trackGradient="linear-gradient(to right, #6b8e23, #c5d86d, #f2c94c, #d98e04, #8b5a2b)"
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Emoji theo giá trị"
            source="c-slider-12"
            hint="endContent nhận hàm (value) ⇒ ReactNode; nhãn chữ đi qua formatValue nên screen reader đọc 'Tốt'."
            code={`<AppSlider min={1} max={5}\n  endContent={(v) => QUALITY[v - 1].emoji}\n  formatValue={(v) => QUALITY[v - 1].label} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Đánh giá chất lượng"
                defaultValue={4}
                min={1}
                max={5}
                valueDisplay="text"
                formatValue={(v) => QUALITY[v - 1]?.label ?? ""}
                endContent={(v) => (
                  <span aria-hidden className="text-2xl leading-none">
                    {QUALITY[v - 1]?.emoji}
                  </span>
                )}
              />
            </div>
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Vạch chia</h2>
        <div>
          <DemoRow
            title="Nhãn mốc"
            source="c-slider-9"
            hint="marks là số ⇒ có nhãn qua formatValue, đặt đúng vị trí giá trị (không phải chia đều)."
            code={`<AppSlider min={5} max={35} marks={[5, 20, 35]}\n  formatValue={(v) => \`\${v} GB\`} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Dung lượng lưu trữ"
                defaultValue={15}
                min={5}
                max={35}
                marks={[5, 20, 35]}
                formatValue={(v) => `${v} GB`}
              />
            </div>
          </DemoRow>

          <DemoRow
            title="Vạch từng bước"
            source="c-slider-10"
            hint="showTicks vẽ vạch; mốc dạng { value } không có nhãn thành vạch ngắn. Vạch trong phần đã chọn tô màu primary."
            code={`const marks = range(0, 12).map((m) => m % 2 ? { value: m } : m)\n<AppSlider max={12} marks={marks} showTicks />`}
          >
            <div className="max-w-sm">
              <AppSlider
                label="Thời hạn hợp đồng (tháng)"
                defaultValue={5}
                max={12}
                marks={CONTRACT_MARKS}
                showTicks
              />
            </div>
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Logic</h2>
        <div>
          <DemoRow
            title="Icon hai bên"
            hint="startContent / endContent nhận ReactNode tĩnh."
            code={`<AppSlider startContent={<Icon />} endContent={<Icon />} />`}
          >
            <div className="max-w-sm">
              <AppSlider
                aria-label="Lưu lượng"
                defaultValue={35}
                startContent={
                  <AppHugeIcon
                    icon={DropletIcon}
                    size={14}
                    className="text-muted-foreground"
                  />
                }
                endContent={
                  <AppHugeIcon
                    icon={RainDropIcon}
                    size={18}
                    className="text-muted-foreground"
                  />
                }
              />
            </div>
          </DemoRow>

          <DemoRow
            title="onValueChange và onValueCommit"
            hint="Kéo một lần: Change bắn hàng chục lần, Commit chỉ bắn khi thả. Gọi API ở Commit để không spam request."
            code={`<AppSlider onValueCommit={(v) => saveSetting(v)} />`}
          >
            <div className="max-w-sm">
              <CommitDemo />
            </div>
          </DemoRow>

          <DemoRow
            title="Form native"
            hint="name ⇒ Radix render input ẩn; khoảng gửi dưới dạng name[] nhiều giá trị."
            code={`<form><AppSlider name="budget" defaultValue={[20, 45]} /></form>\n// FormData.getAll("budget[]")`}
          >
            <div className="max-w-sm">
              <NativeFormDemo />
            </div>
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
                  <td className="px-3 py-2 font-mono whitespace-nowrap">
                    {name}
                  </td>
                  <td className="px-3 py-2 font-mono text-muted-foreground">
                    {type}
                  </td>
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
