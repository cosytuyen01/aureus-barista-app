import { Outlet, createFileRoute } from "@tanstack/react-router"

/** Layout path `/san-pham` — list ở index, chi tiết ở `$slug` (cần Outlet). */
export const Route = createFileRoute("/_landing/san-pham")({
  component: () => <Outlet />,
})
