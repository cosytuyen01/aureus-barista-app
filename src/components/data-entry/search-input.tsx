import { useState, useEffect, useRef, memo } from "react"
import { Search, X } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib"
import { inputFieldClass } from "./app-input"

interface InputSearchProps {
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
  placeholder = "Nhập nội dung...",
  onChange,
  onSubmit,
  defaultValue = "",
  value,
  className = "",
  debounceTime = 500,
  isLoading = false,
}: InputSearchProps) => {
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
    <InputGroup className={cn("h-9 w-80 overflow-hidden bg-card", className)}>
      {/* Icon kính lúp ở đầu */}
      <InputGroupAddon>
        {isLoading ? (
          <Spinner />
        ) : (
          <Search className="size-4 text-muted-foreground" />
        )}
      </InputGroupAddon>

      <InputGroupInput
        disabled={isLoading}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSubmit?.(searchTerm)
          }
        }}
        placeholder={placeholder}
        className={cn(inputFieldClass, searchTerm ? "pr-10" : "pr-3")} // Tạo khoảng trống cho nút X ở cuối
      />

      {/* Nút X xóa nhanh - Chỉ hiện khi có nội dung */}
      {searchTerm && (
        <InputGroupAddon
          align="inline-end"
          className="cursor-pointer transition-colors hover:text-foreground"
          onClick={handleClear}
        >
          <X className="size-4 text-muted-foreground" />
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
