"use client"

import { EmptyState } from "@/components/data-display"
import { Button } from "@/components/ui/button"

interface MobileStackNotFoundProps {
  title: string
  description?: string
  /** Có thì hiện nút lùi — cùng hành vi nút "‹" của cấp. */
  back?: { label: string; onClick: () => void }
}

/** Cấp chi tiết không còn dữ liệu (đã xoá, ngoài phạm vi, id trên link sai). */
export function MobileStackNotFound({
  title,
  description,
  back,
}: MobileStackNotFoundProps) {
  return (
    <EmptyState
      variant="error"
      title={title}
      description={description}
      action={
        back ? (
          <Button variant="outline" size="sm" onClick={back.onClick}>
            {back.label}
          </Button>
        ) : undefined
      }
    />
  )
}
