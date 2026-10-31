import { APP_API_TARGET, APP_USE_MOCK } from '@/config/env';
import { AppCard } from '@/components/layout/app-card';

/** Bắt buộc phải tồn tại: `getDefaultPathForPortal('dev')` trả về `/monitoring`. */
export default function MonitoringPage() {
  const rows: Array<[string, string]> = [
    ['Chế độ dữ liệu', APP_USE_MOCK ? 'Mock (chưa có backend)' : 'API thật'],
    ['API_PROXY_TARGET', APP_API_TARGET || '(chưa cấu hình)'],
    ['JWT_SECRET', process.env.JWT_SECRET ? 'đã cấu hình' : 'THIẾU — mọi token sẽ bị từ chối'],
    ['NODE_ENV', process.env.NODE_ENV ?? '(không rõ)'],
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Giám sát vận hành</h1>
      <AppCard title="Cấu hình runtime">
        <dl className="divide-y text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-mono text-xs">{value}</dd>
            </div>
          ))}
        </dl>
      </AppCard>
    </div>
  );
}
