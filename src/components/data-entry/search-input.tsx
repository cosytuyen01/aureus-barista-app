import { useState, useEffect, useRef, useId, memo } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui-compat/input-group"
import { Spinner } from "@/components/ui-compat/spinner"
import AppHugeIcon from "@/components/general/app-huge-icon"
import { cn } from "@/lib"
import {
  floatingLabelClass,
  inputFieldClass,
  inputStartAddonClass,
  inputValueClass,
  inputWrapFieldClass,
} from "./app-input"
import { FloatingFieldOutline } from "./floating-field-outline"

interface InputSearchProps {
  /** Nhãn nổi; mặc định lấy placeholder để tương thích các toolbar hiện có. */
  label?: string
  placeholder?: string
  onChange?: (value: string) => void
  onSubmit?: (value: string) => void
  defaultValue?: string
  /**
   * Giá trị nguồn bên ngoài (vd `keyword` trên URL). Đổi từ bên ngoài — nút
   * "Xoá bộ lọc", back/forward — thì ô nhập theo. Giá trị chính ô vừa bắn ra
   * quay về thì bỏ qua, để URL bắt kịp không ghi đè chữ người dùng đang gõ dở.
   */
  value?: string
  className?: string
  debounceTime?: number
  isLoading?: boolean
}

const SearchInput = ({
  label,
  placeholder = "Nhập nội dung...",
  onChange,
  onSubmit,
  defaultValue = "",
  value,
  className = "",
  debounceTime = 500,
  isLoading = false,
}: InputSearchProps) => {
  const inputId = useId()
  const floatingLabel = label ?? placeholder
  const [searchTerm, setSearchTerm] = useState(value ?? defaultValue)
  // Giá trị gần nhất mà ô và nơi gọi đã khớp nhau. Không bắn lại `onChange`
  // cho giá trị này — kể cả lúc mount hay khi `onChange` đổi identity — nên
  // nơi gọi khỏi phải tự chặn (đổi filter thường kéo theo về trang 1).
  const syncedRef = useRef(value ?? defaultValue)

  useEffect(() => {
    if (value === undefined || value === syncedRef.current) return
    syncedRef.current = value
    setSearchTerm(value)
  }, [value])

  // Debounce: chỉ bắn `onChange` khi người dùng dừng gõ `debounceTime` ms.
  useEffect(() => {
    if (searchTerm === syncedRef.current) return
    const handler = setTimeout(() => {
      syncedRef.current = searchTerm
      onChange?.(searchTerm)
    }, debounceTime)

    return () => clearTimeout(handler)
  }, [searchTerm, debounceTime, onChange])

  const handleClear = () => {
    setSearchTerm("")
    onSubmit?.("")
  }

  return (
    <InputGroup
      className={cn(
        inputFieldClass,
        inputWrapFieldClass,
        "w-80 border-transparent bg-card has-[[data-slot=input-group-control]:focus-visible]:border-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0",
        className
      )}
    >
      <FloatingFieldOutline
        label={floatingLabel}
        insetClassName="w-3"
        className="group-has-[[data-slot=input-group-control]:focus]/input-group:border-ring"
        ringClassName="group-has-[[data-slot=input-group-control]:focus-visible]/input-group:opacity-100"
        notchClassName="group-has-[input:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]/input-group:max-w-[calc(100%-3rem)] group-has-[input:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]/input-group:border-t-transparent"
      />
      {/* Icon kính lúp ở đầu */}
      <InputGroupAddon className={inputStartAddonClass}>
        {isLoading ? (
          <Spinner className="size-4 text-primary" />
        ) : (
          <AppHugeIcon icon="Search01Icon" className="size-4 text-primary" />
        )}
      </InputGroupAddon>

      <div className="contents">
        <InputGroupInput
          id={inputId}
          disabled={isLoading}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSubmit?.(searchTerm)
            }
          }}
          placeholder={placeholder || " "}
          className={cn(
            inputFieldClass,
            inputValueClass,
            "peer pl-3 placeholder:opacity-0 focus:placeholder:opacity-100",
            floatingLabel === placeholder && "focus:placeholder:opacity-0"
          )}
        />
        <label
          htmlFor={inputId}
          data-slot="floating-label"
          className={cn(
            floatingLabelClass,
            "left-9 text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs"
          )}
        >
          {floatingLabel}
        </label>
      </div>

      {/* Nút X xóa nhanh - Chỉ hiện khi có nội dung */}
      {searchTerm && (
        <InputGroupAddon
          align="inline-end"
          className="cursor-pointer transition-colors hover:text-foreground"
          onClick={handleClear}
        >
          <AppHugeIcon icon="Cancel01Icon" className="size-4 text-primary" />
        </InputGroupAddon>
      )}

      {/* <InputGroupAddon align="inline-end">
        <InputGroupButton variant="outline" className='dark:bg-slate-900'
          onClick={() => {
            onSubmit?.(searchTerm);
          }}
        >Tìm kiếm</InputGroupButton>
      </InputGroupAddon> */}
    </InputGroup>
  )
}

export default memo(SearchInput)
