import type { ReactNode } from 'react';
import { LandingFooter } from '@/layouts/landing/landing-footer';
import { LandingShell } from '@/layouts/landing';

/**
 * Layout nhóm route `(landing)`.
 *
 * Song song với `src/app/app/layout.tsx` về vai trò nhưng không có bước kiểm
 * phiên: landing nằm trong danh sách route công khai (`src/lib/auth/public-routes.ts`).
 */
export default function LandingLayout({ children }: { children: ReactNode }) {
  return <LandingShell footer={<LandingFooter />}>{children}</LandingShell>;
}
