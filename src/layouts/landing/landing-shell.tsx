import type { ReactNode } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LandingHeader } from './landing-header';

/**
 * Vỏ chung cho mọi trang trong nhóm route `(landing)`.
 *
 * Khác `ProtectedShell`: không sidebar, không phiên đăng nhập — landing là bề
 * mặt công khai nên không có gì để gác ở đây.
 *
 * `footer` đi vào qua prop chứ không import trực tiếp: file này là 'use client'
 * nên mọi thứ nó import đều bị kéo sang bundle client, kể cả phần chỉ toàn
 * markup tĩnh.
 *
 * Chỉ trang chủ mở đầu bằng hero ảnh tối nên mới cho header đè lên trong suốt.
 * `trailingSlash: true` khiến pathname về là `/` hay `/about/`, nên phải chuẩn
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
