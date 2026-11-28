import { memo, useLayoutEffect, useState, type ReactNode } from "react"

import { AppSheetStackHost } from "@/components/feedback/app-sheet"
import { clientOnly } from "@/lib/client-only"
import { usePathname } from "@/lib/navigation"
import { usersStoreInstance, useUsersContext } from "@/features/app/users/stores"

const UserCreateSheet = clientOnly(() =>
  import("@/features/app/users/components/user-create-sheet").then(
    (module) => module.UserCreateSheet
  )
)

/** Store-driven overlays close when the route changes, so none reopens on the next page. */
const CLOSE_ON_NAVIGATE: Array<() => void> = [
  () => usersStoreInstance.getState().closeModal(),
]

/**
 * Mounts on the first open and stays mounted, so the close animation plays and
 * the lazy chunk loads only when someone actually opens the overlay.
 */
function MountOnFirstOpen({ open, children }: { open: boolean; children: ReactNode }) {
  const [armed, setArmed] = useState(open)
  if (open && !armed) setArmed(true)
  return armed ? children : null
}

function UserCreateOverlay() {
  const open = useUsersContext((s) => Boolean(s.modals.CREATE))
  return (
    <MountOnFirstOpen open={open}>
      <UserCreateSheet />
    </MountOnFirstOpen>
  )
}

/**
 * Overlay của mọi module mở bằng cờ trong store, mount một lần trong shell —
 * `openModal` gọi từ route nào cũng có sheet để mở (dialog không mount thì
 * `openModal` không làm gì). Một `AppSheetStackHost` vẽ lớp phủ chung cho mọi
 * `AppSheet`.
 *
 * Thêm module mới: một `XxxOverlay` đọc cờ từ store của module, sheet nạp bằng
 * `clientOnly`, và một dòng đóng trong `CLOSE_ON_NAVIGATE`.
 */
export const GlobalOverlays = memo(function GlobalOverlays() {
  const pathname = usePathname()

  useLayoutEffect(() => {
    CLOSE_ON_NAVIGATE.forEach((close) => close())
  }, [pathname])

  return (
    <>
      <UserCreateOverlay />
      <AppSheetStackHost />
    </>
  )
})
