"use client"

import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"

import { BadgeStatus } from "@/components/data-display"
import { useT } from "@/lib/i18n"
import { RoleBadge } from "@/components/data-display/role-badge"

import type { User } from "../types/user"
import { formatUserDate } from "./user-format"

/**
 * Memo theo `d` — mảng cột mới mỗi render khiến `useTableCore` dựng lại
 * column model mỗi lần. Chỉ 3 cột BE sort được (`USER_SORT_FIELD_TO_COLUMN`);
 * cột khác phải `enableSorting: false`, nếu không bấm header sẽ bị
 * `useUsersTable` đổi ngược về `CreatedAt desc`.
 */
export function useUserColumns(): ColumnDef<User>[] {
  const { dict } = useT()
  const d = dict.users

  return useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "username",
        accessorKey: "Username",
        header: d.columns.username,
        size: 200,
        meta: { align: "left" },
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.Username}</span>
        ),
      },
      {
        id: "fullName",
        accessorKey: "FullName",
        header: d.columns.fullName,
        size: 240,
        meta: { align: "left" },
      },
      {
        // Vai trò HỆ THỐNG của tài khoản (`user_roles`).
        id: "roles",
        accessorFn: (user) => user.Roles?.map((r) => r.Code).join(", "),
        header: d.columns.roles,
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
            <span className="text-muted-foreground">{d.noRole}</span>
          ),
      },
      {
        id: "IsActive",
        accessorKey: "IsActive",
        header: d.columns.status,
        size: 140,
        enableSorting: false,
        meta: { align: "left" },
        cell: ({ row }) =>
          row.original.IsActive ? (
            <BadgeStatus status="ACTIVE">{d.status.active}</BadgeStatus>
          ) : (
            <BadgeStatus status="INACTIVE">{d.status.inactive}</BadgeStatus>
          ),
      },
      {
        id: "CreatedAt",
        accessorKey: "CreatedAt",
        header: d.columns.createdAt,
        size: 140,
        meta: { align: "left" },
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {formatUserDate(row.original.CreatedAt)}
          </span>
        ),
      },
    ],
    [d]
  )
}
