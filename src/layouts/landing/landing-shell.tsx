import type { ReactNode } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LandingHeader } from './landing-header';

/**
 * Vỏ chung cho mọi trang trong nhóm route `(landing)`.
 *
 * Khác `ProtectedShell`: không sidebar, không phiên đăng nhập — landing là bề
 * mặt công khai nên không có gì để gác ở đây.
 *
 * `footer` comes in as a prop so another landing layout can swap it without
 * touching the shell.
 *
 * Chỉ trang chủ mở đầu bằng hero ảnh tối nên mới cho header đè lên trong suốt.
 * Router `trailingSlash: "always"` khiến pathname về là `/` hay `/about/`, nên phải chuẩn
 * hoá dấu gạch cuối trước khi so sánh.
 */
export function LandingShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh flex-col bg-background">
        <LandingHeader />
        <main className={'flex-1'}>{children}</main>
        {/* <main className={isHome ? 'flex-1' : 'flex-1 pt-16'}>{children}</main> */}
        {footer}
      </div>
    </TooltipProvider>
  );
}

export default LandingShell;
