import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"

import { BadgeStatus } from "@/components/data-display"
import { RoleBadge } from "@/components/data-display/role-badge"

import type { User } from "../types/user"
import { formatUserDate } from "./user-format"
import { m } from "@/lib/i18n/messages";

/**
 * Memo một lần (đổi ngôn ngữ remount cả cây) — mảng cột mới mỗi render khiến `useTableCore` dựng lại
 * column model mỗi lần. Chỉ 3 cột BE sort được (`usersTableKit.sortFields`);
 * cột khác phải `enableSorting: false`, nếu không bấm header sẽ bị
 * `UsersListDesktop` đổi ngược về `CreatedAt desc`. `id` cột phải trùng
 * `USERS_COLUMN_SPECS`.
 */
export function useUserColumns(): ColumnDef<User>[] {
  return useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "username",
        accessorKey: "Username",
        header: m["users.columns.username"](),
        size: 200,
        meta: { align: "left" },
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.Username}</span>
        ),
      },
      {
        id: "fullName",
        accessorKey: "FullName",
        header: m["users.columns.fullName"](),
        size: 240,
        meta: { align: "left" },
      },
      {
        // Vai trò HỆ THỐNG của tài khoản (`user_roles`).
        id: "roles",
        accessorFn: (user) => user.Roles?.map((r) => r.Code).join(", "),
        header: m["users.columns.roles"](),
        size: 220,
        enableSorting: false,
        meta: { align: "left" },
        cell: ({ row }) =>
          row.original.Roles?.length ? (
            <span className="flex flex-wrap gap-1">
              {row.original.Roles.map((role) => (
                <RoleBadge key={role.Code} code={role.Code} />
              ))}
            </span>
          ) : (
            <span className="text-muted-foreground">{m["users.noRole"]()}</span>
          ),
      },
      {
        id: "IsActive",
        accessorKey: "IsActive",
        header: m["users.columns.status"](),
        size: 140,
        enableSorting: false,
        meta: { align: "left" },
        cell: ({ row }) =>
          row.original.IsActive ? (
            <BadgeStatus status="ACTIVE">{m["users.status.active"]()}</BadgeStatus>
          ) : (
            <BadgeStatus status="INACTIVE">{m["users.status.inactive"]()}</BadgeStatus>
          ),
      },
      {
        id: "CreatedAt",
        accessorKey: "CreatedAt",
        header: m["users.columns.createdAt"](),
        size: 140,
        meta: { align: "left" },
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {formatUserDate(row.original.CreatedAt)}
          </span>
        ),
      },
    ],
    []
  )
}
