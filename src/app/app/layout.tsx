import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { getAppNav } from "@/config/nav"
import { hasPortalAccess } from "@/config/portal-access"
import { getServerSession } from "@/modules/auth/server/auth-session"
import { AUTH_STATE_KEY } from "@/modules/auth/constants"
import { SessionRestorer } from "@/modules/auth/components/session-restorer"
import { AuthSessionProvider } from "@/modules/auth/providers/auth-session-provider"
import { ProtectedShell } from "@/layouts/protected/protected-shell"
import { AgentationDev } from "@/components/dev/agentation-dev"

/**
 * Layout App Portal.
 *
 * `src/proxy.ts` đã chặn ở tầng ngoài; kiểm tra lại ở đây là lớp phòng thủ thứ
 * hai, đồng thời là nơi lấy `role` đã xác thực để dựng menu ngay từ lần render
 * đầu — nhờ vậy sidebar không nhấp nháy.
 */
export default async function AppPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession()
  const cookieStore = await cookies()

  // Access token hết hạn nhưng phiên vẫn còn: đổi token ở client rồi render
  // lại, thay vì đá về login. Không có nhánh này thì người dùng bị đăng xuất
  // mỗi 15 phút — đúng bằng tuổi thọ access token.
  if (!session && cookieStore.get(AUTH_STATE_KEY)) {
    return <SessionRestorer />
  }

  // redirect() ném NEXT_REDIRECT — không được bọc trong try/catch.
  if (!session) redirect("/auth/login")
  if (!hasPortalAccess(session.roles, "app"))
    redirect("/auth/login")

  const defaultSidebarOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return (
    <>
      <AuthSessionProvider session={session}>
        <ProtectedShell
          navSections={getAppNav(session.primaryRole)}
          defaultSidebarOpen={defaultSidebarOpen}
        >
          {children}
        </ProtectedShell>
      </AuthSessionProvider>
      <AgentationDev />
    </>
  )
}