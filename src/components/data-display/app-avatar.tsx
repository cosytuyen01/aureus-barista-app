"use client";

import { memo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface AppAvatarProps {
  className?: string;
  fullName?: string | null;
  src?: string | null;
  /** Figma mobile header: gradient xanh, chữ trắng, viền trắng + shadow. */
  solid?: boolean;
}

/** Chữ cái đầu của họ và tên: "Trần Thị Bảy" → "TB". */
function getInitials(fullName?: string | null): string {
  const parts = fullName?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase();
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase();
}

const AppAvatar = ({ className, fullName, src, solid = false }: AppAvatarProps) => (
  <Avatar
    className={cn(
      solid
        ? "border-2 border-white shadow-[0_2px_10px_rgb(0_0_0/12%)] after:hidden"
        : "border border-primary/60 shadow-sm",
      className,
    )}
  >
    {src ? <AvatarImage src={src} alt={fullName ?? "Ảnh đại diện"} className="bg-primary/20" /> : null}
    <AvatarFallback
      className={cn(
        "text-xs font-semibold",
        solid
          ? "bg-gradient-to-br from-primary to-brand-secondary text-white"
          : "bg-primary/10 text-primary",
      )}
    >
      {getInitials(fullName)}
    </AvatarFallback>
  </Avatar>
);

export default memo(AppAvatar);
