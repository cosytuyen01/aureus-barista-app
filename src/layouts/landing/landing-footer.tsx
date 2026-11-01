import AppLogo from '@/layouts/protected/app-logo';
import { siteConfig } from '@/config/site';
import { LandingContainer } from './landing-container';
import { m } from "@/lib/i18n/messages";

/**
 * Footer landing — logo, mô tả ngắn và hàng bản quyền.
 *
 * Không dùng lại `src/layouts/protected/app-footer.tsx`: file đó gọi
 * `useSidebar()` để bù trừ chiều rộng sidebar, nên sẽ ném lỗi khi render ngoài
 * `SidebarProvider`.
 *
 * `LandingShell` receives it through the `footer` prop, so another landing
 * layout can swap the footer without touching the shell.
 */
export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-landing-surface">
      <LandingContainer className="flex flex-col gap-10 py-14 sm:flex-row sm:items-start sm:justify-between">
        <div className="sm:max-w-sm">
          <AppLogo className="h-9" />
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {m["landing.footer.tagline"]()}
          </p>
        </div>
      </LandingContainer>

      <div className="border-t">
        <LandingContainer className="py-5 text-xs text-muted-foreground">
          <p>
            © {year}{' '}
            <a
              href={siteConfig.copyright.url}
              rel="noopener noreferrer"
              className="text-foreground/80 hover:text-primary"
            >
              {siteConfig.copyright.name}
            </a>
          </p>
        </LandingContainer>
      </div>
    </footer>
  );
}

export default LandingFooter;