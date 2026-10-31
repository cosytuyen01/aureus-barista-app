import Link from 'next/link';
import AppLogo from '@/layouts/protected/app-logo';
import { siteConfig } from '@/config/site';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { LandingContainer } from './landing-container';

/**
 * Footer landing — logo, mô tả ngắn và hàng bản quyền.
 *
 * Không dùng lại `src/layouts/protected/app-footer.tsx`: file đó gọi
 * `useSidebar()` để bù trừ chiều rộng sidebar, nên sẽ ném lỗi khi render ngoài
 * `SidebarProvider`.
 *
 * Server Component: chỉ toàn liên kết tĩnh nên không có lý do gì để nó chiếm
 * chỗ trong bundle client. `LandingShell` nhận nó qua prop `footer` thay vì
 * import trực tiếp — import trực tiếp từ một file 'use client' sẽ kéo nó sang
 * phía client.
 */
export async function LandingFooter() {
  const { dict } = await getDictionary();
  const d = dict.landing;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-landing-surface">
      <LandingContainer className="flex flex-col gap-10 py-14 sm:flex-row sm:items-start sm:justify-between">
        <div className="sm:max-w-sm">
          <AppLogo className="h-9" />
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {d.footer.tagline}
          </p>
        </div>
      </LandingContainer>

      <div className="border-t">
        <LandingContainer className="py-5 text-xs text-muted-foreground">
          <p>
            © {year}{' '}
            <Link
              href={siteConfig.copyright.url}
              className="text-foreground/80 hover:text-primary"
            >
              {siteConfig.copyright.name}
            </Link>
          </p>
        </LandingContainer>
      </div>
    </footer>
  );
}

export default LandingFooter;