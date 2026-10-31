"use client"

import { ROLES } from "@/config/roles"
import { useT } from "@/lib/i18n"

/**
 * Bảng quyền truy cập portal theo vai trò — render N row, mỗi row lookup nhãn
 * qua từ điển.
 */
export function RolesAccessTable({ codes }: { codes: readonly string[] }) {
  const { dict } = useT()
  const labels = dict.roles.labels as Record<string, string | undefined>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 pr-4 font-medium">Vai trò</th>
            <th className="py-2 pr-4 font-medium">App Portal</th>
            <th className="py-2 font-medium">Dev Portal</th>
          </tr>
        </thead>
        <tbody>
          {codes.map((role) => (
            <tr key={role} className="border-b last:border-0">
              <td className="py-2 pr-4">{labels[role] ?? role}</td>
              <td className="py-2 pr-4">✓</td>
              <td className="py-2">{role === ROLES.Admin ? "Có" : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
