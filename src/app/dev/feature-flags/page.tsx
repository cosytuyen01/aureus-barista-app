import { ROLE_CODES } from '@/config/roles';
import { AppCard } from '@/components/layout/app-card';

import { RolesAccessTable } from './roles-access-table';

/**
 * Bảng dưới nêu đúng quy tắc đang chạy: App Portal mở cho mọi vai trò hợp lệ,
 * Dev Portal chỉ mở cho `Admin`.
 */
export default function FeatureFlagsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Cờ tính năng</h1>

      <AppCard title="Quyền truy cập portal">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            App Portal mở cho mọi vai trò hợp lệ. Dev Portal chỉ mở cho tài khoản
            có vai trò <strong className="text-foreground">Admin</strong>.
          </p>

          <RolesAccessTable codes={ROLE_CODES} />
        </div>
      </AppCard>
    </div>
  );
}
