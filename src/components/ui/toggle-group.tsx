import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

import { asChildProps } from "./slot"
import { toggleVariants } from "./toggle"

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
    multiple?: boolean
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
  multiple: false,
})

type ToggleGroupValueProps =
  | {
      type?: "single"
      value?: string
      defaultValue?: string
      onValueChange?(value: string): void
    }
  | {
      type: "multiple"
      value?: string[]
      defaultValue?: string[]
      onValueChange?(value: string[]): void
    }

/**
 * Keeps the Radix value contract on top of Base UI: `type` picks single or
 * multiple selection, a single group takes and reports a plain string (`""`
 * when nothing is pressed), `loop` maps to `loopFocus`. Focus is always roving,
 * so Radix's `rovingFocus` has no counterpart.
 */
function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  type = "single",
  value,
  defaultValue,
  onValueChange,
  loop,
  ...props
}: Omit<
  ToggleGroupPrimitive.Props,
  "multiple" | "value" | "defaultValue" | "onValueChange" | "loopFocus"
> &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
    loop?: boolean
  } & ToggleGroupValueProps) {
  const multiple = type === "multiple"
  const toArray = (input: string | string[] | undefined) =>
    input === undefined
      ? undefined
      : Array.isArray(input)
        ? input
        : input
          ? [input]
          : []

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      multiple={multiple}
      orientation={orientation}
      loopFocus={loop}
      value={toArray(value)}
      defaultValue={toArray(defaultValue)}
      onValueChange={
        onValueChange
          ? (next) =>
              multiple
                ? (onValueChange as (value: string[]) => void)([...next])
                : (onValueChange as (value: string) => void)(next[0] ?? "")
          : undefined
      }
      role={multiple ? undefined : "radiogroup"}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-md data-[size=sm]:rounded-[min(var(--radius-md),8px)] data-vertical:flex-col data-vertical:items-stretch",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation, multiple }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  asChild,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props &
  VariantProps<typeof toggleVariants> & { asChild?: boolean }) {
  const context = React.useContext(ToggleGroupContext)
  const asChildRender = asChildProps(asChild, children)

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-md group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        className
      )}
      {...(context.multiple
        ? asChildRender
        : { render: radioRender(asChildRender.render), children: asChildRender.children })}
      {...props}
    />
  )
}

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref) ref.current = node
}

/**
 * A single-selection group is a radio group for assistive technology (Radix
 * did this); Base UI exposes pressed toggle buttons instead.
 */
function radioRender(child: React.ReactElement | undefined) {
  return function renderRadio(
    props: React.ComponentPropsWithRef<"button">,
    state: { pressed: boolean }
  ) {
    const radio = {
      role: "radio",
      "aria-checked": state.pressed,
      "aria-pressed": undefined,
    }
    if (!child) return <button {...mergeProps<"button">(props, radio)} />

    const { ref: childRef, ...childProps } = child.props as React.ComponentProps<"button">
    const merged = mergeProps<"button">(
      mergeProps<"button">(props, childProps),
      radio
    )
    if (childRef) {
      merged.ref = (node: HTMLButtonElement | null) => {
        assignRef(props.ref, node)
        assignRef(childRef, node)
      }
    }
    return React.cloneElement(child, merged)
  }
}

export { ToggleGroup, ToggleGroupItem }
