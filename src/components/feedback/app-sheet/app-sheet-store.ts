/**
 * Stack các `AppSheet` đang mở — nguồn sự thật cho lớp overlay dùng chung.
 *
 * Vì sao cần store: Radix `Dialog` tự render overlay riêng cho từng instance.
 * Mở 3 sheet chồng nhau sẽ có 3 lớp `bg-black/80` chồng lên → nền đậm dần.
 * `AppSheet` vì vậy tắt overlay riêng của Radix và đăng ký vào store này; một
 * lớp overlay duy nhất được vẽ ở `AppSheetStackHost`.
 *
 * Thứ tự trong `entries` là thứ tự MỞ, không phải thứ tự mount: `GlobalOverlays`
 * mount sẵn toàn bộ sheet ở trạng thái đóng, nên sheet mở sau luôn là sheet
 * trên cùng dù React tree đứng sớm hơn.
 *
 * Sheet đóng rồi mở lại sẽ được đẩy lên cuối `entries` — đúng như mong đợi:
 * sheet vừa mở là sheet trên cùng.
 *
 * Giữ entry trong suốt animation đóng để overlay không hạ xuống sớm.
 * Entry đang đóng chặn click overlay tiếp theo, tránh đóng thêm sheet dưới.
 * Callback được cập nhật tại chỗ, không thay đổi thứ tự stack.
 */

import { create } from "zustand"

export interface AppSheetEntry {
  /** Định danh ổn định — sheet tự sinh, không cần caller truyền. */
  id: string
  /** Nhãn để debug trong DevTools. */
  label: string
  /** Đóng sheet này — gọi khi overlay yêu cầu đóng sheet trên cùng. */
  requestClose: () => void
  /** Vẫn hiển thị trong animation đóng nhưng không nhận yêu cầu đóng mới. */
  closing?: boolean
}

/**
 * Kết quả của một lần đăng ký sheet.
 *
 * AppSheet gọi `unregister` khi đóng xong hoặc unmount.
 * Gọi nhiều lần cũng an toàn.
 */
export interface AppSheetRegistration {
  /** Xoá entry khỏi stack. An toàn khi gọi nhiều lần. */
  unregister: () => void
}

interface AppSheetState {
  entries: AppSheetEntry[]
  /**
   * Đăng ký sheet đang mở. **Giữ nguyên vị trí** nếu id đã có — đăng ký lại
   * (do `requestClose` đổi identity) không được đổi thứ tự stack.
   *
   * Trả về hàm gỡ đăng ký — dùng làm cleanup của `useEffect`.
   */
  register: (entry: AppSheetEntry) => AppSheetRegistration
  /**
   * Cập nhật entry đã có mà **không đổi thứ tự** — dùng khi callback đóng của
   * sheet đổi identity theo render.
   */
  updateEntry: (id: string, patch: Partial<Omit<AppSheetEntry, "id">>) => void
  /** Đóng sheet trên cùng — dùng cho click overlay. */
  closeTop: () => void
}

/**
 * Bậc z-index của content sheet, tính theo VỊ TRÍ trong stack.
 *
 * Vì sao cần: mọi content của Radix `Dialog` đều ở `z-50` ⇒ thứ tự vẽ là
 * thứ tự MOUNT portal trong `document.body`, không phải thứ tự mở. `GlobalOverlays`
 * mount sheet theo thứ tự cố định (vd `FarmLocationOverlay` trước
 * `FarmModalsOverlay`), nên sheet mount trước nhưng mở sau sẽ bị vẽ dưới sheet
 * kia nếu cả hai mở cùng lúc.
 *
 * Chừa một bậc giữa các sheet để overlay nằm ngay dưới sheet trên cùng,
 * phủ cả trang nền và mọi sheet phía dưới mà không cộng dồn độ tối.
 */
export const APP_SHEET_BASE_Z_INDEX = 50

/** `z-index` cho sheet ở vị trí `index` (0 = sheet dưới cùng). */
export const appSheetZIndex = (index: number) =>
  APP_SHEET_BASE_Z_INDEX + 1 + index * 2

export const useAppSheetStore = create<AppSheetState>((set, get) => ({
  entries: [],

  register: (entry) => {
    const existing = get().entries.findIndex((e) => e.id === entry.id)

    set((state) => {
      if (existing >= 0 && state.entries[existing].closing && !entry.closing) {
        // Mở lại trong lúc đang đóng: trở thành sheet mới nhất.
        return { entries: [...state.entries.filter((e) => e.id !== entry.id), entry] }
      }
      if (existing >= 0) {
        // Đã có và vẫn mở: cập nhật tại chỗ, không đổi thứ tự.
        const entries = [...state.entries]
        entries[existing] = { ...entries[existing], ...entry }
        return { entries }
      }
      // Mới: vào cuối — sheet vừa mở là sheet trên cùng.
      return { entries: [...state.entries, entry] }
    })

    return {
      unregister: () => {
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== entry.id),
        }))
      },
    }
  },

  updateEntry: (id, patch) => {
    set((state) => {
      const index = state.entries.findIndex((e) => e.id === id)
      if (index < 0) return state
      const entries = [...state.entries]
      entries[index] = { ...entries[index], ...patch }
      return { entries }
    })
  },

  closeTop: () => {
    const { entries } = get()
    const top = entries[entries.length - 1]
    if (top && !top.closing) top.requestClose()
  },
}))
