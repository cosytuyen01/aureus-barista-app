import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEV_NAV } from '@/config/nav';
import { hasPortalAccess } from '@/config/portal-access';
import { getServerSession } from '@/modules/auth/server/auth-session';
import { AUTH_STATE_KEY } from '@/modules/auth/constants';
import { SessionRestorer } from '@/modules/auth/components/session-restorer';
import { AuthSessionProvider } from '@/modules/auth/providers/auth-session-provider';
import { ProtectedShell } from '@/layouts/protected/protected-shell';

/** Dev Portal — chỉ quản trị viên (`Admin`). */
export default async function DevPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  const cookieStore = await cookies();

  // Xem chú thích ở App Portal layout: access token hết hạn không đồng nghĩa
  // phiên đã kết thúc.
  if (!session && cookieStore.get(AUTH_STATE_KEY)) {
    return <SessionRestorer />;
  }

  if (!session) redirect('/auth/login');
  if (!hasPortalAccess(session.roles, 'dev')) redirect('/dashboard');
  const defaultSidebarOpen = cookieStore.get('sidebar_state')?.value !== 'false';

  return (
    <AuthSessionProvider session={session}>
      <ProtectedShell navSections={DEV_NAV} defaultSidebarOpen={defaultSidebarOpen}>
        {children}
      </ProtectedShell>
    </AuthSessionProvider>
  );
}
