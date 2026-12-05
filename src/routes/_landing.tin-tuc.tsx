import { Outlet, createFileRoute } from "@tanstack/react-router"

/** Layout path `/tin-tuc` — list ở index, chi tiết ở `$slug` (cần Outlet). */
export const Route = createFileRoute("/_landing/tin-tuc")({
  component: () => <Outlet />,
})
