import { DashboardScreen } from "@/modules/app/dashboard/screens"
import { SessionRestorer } from "@/modules/auth/components/session-restorer"
import { getServerSession } from "@/modules/auth/server/auth-session"

/**
 * Đích quay về sau đăng nhập cho mọi vai trò.
 *
 * Điều hướng mềm bỏ qua layout, nên access token hết hạn giữa chừng sẽ lọt tới
 * đây. Dựng `SessionRestorer` thay vì `redirect()`: Server Component async ném
 * redirect làm performance track của React 19.2 (dev) gọi `performance.measure`
 * với mốc âm và văng TypeError — xem vercel/next.js#86060.
 *
 * Giữ route `/dashboard` khi thay nội dung: menu và điều hướng sau đăng nhập
 * đều trỏ vào đây.
 */
export default async function DashboardPage() {
  const session = await getServerSession()

  if (!session) return <SessionRestorer />

  return <DashboardScreen />
}