import { AppCard } from "@/components/layout/app-card"
import { APP_USE_MOCK } from "@/config/env"

/**
 * Runtime overview for admins. Only browser-safe values are shown; server
 * variables (backend URL, secrets) stay on the server.
 */
export function MonitoringScreen() {
  const rows: Array<[string, string]> = [
    ["Chế độ dữ liệu", APP_USE_MOCK ? "Mock (chưa có backend)" : "API thật"],
    ["NODE_ENV", process.env.NODE_ENV ?? "(không rõ)"],
  ]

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
  )
}
