/**
 * Nguồn sự thật cho cấp chi tiết mobile đang mở.
 *
 * Dùng Zustand (như `app-sheet-store`) thay vì React Context: cấp đăng ký và
 * nơi tiêu thụ nằm ở hai nhánh cây khác nhau, còn provider có thể được dựng
 * lại (StrictMode, `SkeletonLayout` lúc khởi động). Store sống ngoài cây React
 * nên không mất đăng ký khi provider remount.
 *
 * Đây là state TRÌNH BÀY (tiêu đề + thao tác), không phải dữ liệu thực thể.
 * Việc điều hướng vẫn do `useMobileStack` giữ.
 */

import { create } from "zustand"

import type {
  MobileScreenAction,
  MobileScreenDescriptor,
  ResolvedMobileScreen,
} from "./mobile-screen-types"

type Registration = {
  token: symbol
  ownerKey: string
  /** Scope lúc đăng ký — descriptor chỉ còn hiệu lực khi scope chưa đổi. */
  scope: string
  descriptor: MobileScreenDescriptor
}

interface MobileScreenState {
  registration: Registration | null
  /**
   * Descriptor đã giải — dựng sẵn trong store để nơi tiêu thụ đọc được
   * tham chiếu ỔN ĐỊNH (Zustand so sánh bằng `Object.is`; selector trả về
   * object mới mỗi lần sẽ gây render vô hạn).
   */
  resolved: ResolvedMobileScreen | null
  /**
   * Đăng ký cấp đang mở; trả về hàm gỡ đăng ký.
   *
   * Hàm gỡ GẮN VỚI TOKEN của lần đăng ký đó: effect cũ tới sau không xoá
   * được descriptor mới hơn.
   *
   * `scope` là TUỲ CHỌN — fallback cho lúc store chưa có scope. Bình thường
   * store lấy scope HIỆN TẠI của chính nó, vì giá trị caller đưa vào có thể
   * đã cũ (đổi HTX, profile tải xong) và sẽ làm descriptor bị loại bỏ ngay.
   */
  register: (
    descriptor: MobileScreenDescriptor,
    scope?: string
  ) => () => void
  /** Scope hiện tại — đổi scope thì mọi descriptor cũ mất hiệu lực. */
  scope: string
  setScope: (scope: string) => void
}

/**
 * Dựng descriptor đã giải — `null` khi chưa có cấp nào đăng ký, cấp đã bị
 * gỡ, hoặc scope đã đổi sau lần đăng ký (môi trường đã khác → callback cũ
 * không được chạy).
 */
function buildResolved(
  registration: Registration | null,
  scope: string
): ResolvedMobileScreen | null {
  if (!registration) return null
  if (registration.scope !== scope) return null

  const raw = registration.descriptor
  // `title`/`backLabel`/`actions` đọc khi TIÊU THỤ qua getter: nhãn và danh
  // sách thao tác là động (đổi ngôn ngữ, đổi quyền) mà không cần dựng lại
  // object trong store.
  return {
    ownerKey: raw.ownerKey,
    get title() {
      return typeof raw.title === "function" ? raw.title() : raw.title
    },
    get backLabel() {
      return typeof raw.backLabel === "function" ? raw.backLabel() : raw.backLabel
    },
    onBack: raw.onBack,
    get actions() {
      const list =
        typeof raw.actions === "function" ? raw.actions() : raw.actions
      return list
    },
  }
}

export const useMobileScreenStore = create<MobileScreenState>((set, get) => ({
  registration: null,
  resolved: null,
  scope: "",

  register: (descriptor, scope) => {
    const token = Symbol(descriptor.ownerKey)
    // Scope dùng để đăng ký = scope HIỆN TẠI trong store. Tham số `scope` chỉ
    // là fallback cho lúc store chưa có scope — giá trị caller đưa vào có thể
    // đã cũ (đổi HTX, profile tải xong) và sẽ làm descriptor bị loại bỏ ngay
    // lúc đăng ký.
    const effectiveScope = get().scope || scope || ""
    const registration = {
      token,
      ownerKey: descriptor.ownerKey,
      scope: effectiveScope,
      descriptor,
    }
    set({ registration, resolved: buildResolved(registration, effectiveScope) })

    return () => {
      // Chỉ gỡ đúng lần đăng ký này — effect cũ tới sau không được xoá
      // descriptor mới hơn.
      const current = get().registration
      if (current?.token !== token) return
      set({ registration: null, resolved: null })
    }
  },

  setScope: (scope) => {
    if (get().scope === scope) return
    // Đổi scope (route, tenant, HTX) → descriptor cũ không còn hợp lệ.
    // `registration` bị xoá, nhưng cấp đang mở sẽ đăng ký lại (store đổi ⇒
    // nó re-render ⇒ effect chạy lại) với scope mới.
    set({ scope, registration: null, resolved: null })
  },
}))

/** Chữ ký của phần trình bày — dùng để biết khi nào cần đăng ký lại. */
export function mobileScreenSignature(
  descriptor: MobileScreenDescriptor | null
): string | null {
  if (!descriptor) return null
  const raw = descriptor.actions
  const list = typeof raw === "function" ? raw() : raw
  const title =
    typeof descriptor.title === "function" ? descriptor.title() : descriptor.title
  return `${title}|${list
    .map((action: MobileScreenAction) => `${action.id}:${action.disabled ? 0 : 1}`)
    .join(",")}`
}
