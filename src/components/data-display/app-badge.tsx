import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

const badgeAppColorVariants = cva("", {
  variants: {
    color: {
      primary: "",
      secondary: "",
      success: "",
      warning: "",
      error: "",
      info: "",
      neutral: "",
    },
    variant: {
      default: "",
      secondary: "",
      destructive: "",
      outline: "",
    },
  },
  compoundVariants: [
    // --- SOLID (default variant) ---
    {
      color: "success",
      variant: "default",
      className:
        "border-transparent bg-emerald-500 text-white hover:bg-emerald-600",
    },
    {
      color: "warning",
      variant: "default",
      className:
        "border-transparent bg-amber-500 text-white hover:bg-amber-600",
    },
    {
      color: "error",
      variant: "default",
      className: "border-transparent bg-rose-500 text-white hover:bg-rose-600",
    },
    {
      color: "info",
      variant: "default",
      className: "border-transparent bg-blue-500 text-white hover:bg-blue-600",
    },
    {
      color: "neutral",
      variant: "default",
      className:
        "border-transparent bg-slate-500 text-white hover:bg-slate-600",
    },
    {
      color: "primary",
      variant: "default",
      className: "bg-primary text-primary-foreground hover:bg-primary/80",
    },
    {
      color: "secondary",
      variant: "default",
      className: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    },

    // --- SOFT (secondary variant) ---
    {
      color: "success",
      variant: "secondary",
      className:
        "border-transparent bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80",
    },
    {
      color: "warning",
      variant: "secondary",
      className:
        "border-transparent bg-amber-100 text-amber-700 hover:bg-amber-200/80",
    },
    {
      color: "error",
      variant: "secondary",
      className:
        "border-transparent bg-rose-100 text-rose-700 hover:bg-rose-200/80",
    },
    {
      color: "info",
      variant: "secondary",
      className:
        "border-transparent bg-blue-100 text-blue-700 hover:bg-blue-200/80",
    },
    {
      color: "neutral",
      variant: "secondary",
      className:
        "border-transparent bg-slate-100 text-slate-700 hover:bg-slate-200/80",
    },
    {
      color: "primary",
      variant: "secondary",
      className:
        "border-transparent bg-primary/10 text-primary hover:bg-primary/20",
    },

    // --- OUTLINE (outline variant) ---
    {
      color: "success",
      variant: "outline",
      className:
        "border-emerald-500 bg-transparent text-emerald-600 hover:bg-emerald-50",
    },
    {
      color: "warning",
      variant: "outline",
      className:
        "border-amber-500 bg-transparent text-amber-600 hover:bg-amber-50",
    },
    {
      color: "error",
      variant: "outline",
      className:
        "border-rose-500 bg-transparent text-rose-600 hover:bg-rose-50",
    },
    {
      color: "info",
      variant: "outline",
      className:
        "border-blue-500 bg-transparent text-blue-600 hover:bg-blue-50",
    },
    {
      color: "neutral",
      variant: "outline",
      className:
        "border-slate-500 bg-transparent text-slate-600 hover:bg-slate-50",
    },
    {
      color: "primary",
      variant: "outline",
      className:
        "border-primary bg-transparent text-primary hover:bg-primary/5",
    },
    {
      color: "secondary",
      variant: "outline",
      className:
        "border-secondary bg-transparent text-secondary-foreground hover:bg-secondary/5",
    },
  ],
  defaultVariants: {
    color: "primary",
    variant: "default",
  },
})

export interface BadgeAppProps extends VariantProps<
  typeof badgeAppColorVariants
> {
  children?: React.ReactNode
  className?: string
  color?:
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "error"
    | "info"
    | "neutral"
}

export function BadgeApp({
  children,
  className,
  color = "primary",
  variant = "default",
  ...props
}: BadgeAppProps) {
  return (
    <Badge
      variant={variant as React.ComponentProps<typeof Badge>["variant"]}
      className={cn(badgeAppColorVariants({ color, variant }), className)}
      {...props}
    >
      {children}
    </Badge>
  )
}

export default BadgeApp
