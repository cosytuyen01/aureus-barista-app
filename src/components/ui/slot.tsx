import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

type SlotProps = React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode
  ref?: React.Ref<HTMLElement>
}

/**
 * Merges its props into its only child — the `asChild` pattern. Same rules as
 * Radix `Slot`: handlers of both run, class names are joined, `style` objects
 * merge, refs compose, and any other prop on the child wins. Renders nothing
 * when the child is not an element.
 *
 * Wrappers on Base UI primitives translate `asChild` to the primitive's
 * `render` prop instead (see `asChildProps`); this component serves plain
 * elements and `asChild` props that never had a primitive underneath.
 */
function SlotComponent({ children, ref, ...slotProps }: SlotProps) {
  const element = React.isValidElement(children) ? children : undefined

  return useRender({
    render: element,
    ref,
    props: slotProps,
    enabled: element !== undefined,
  })
}

SlotComponent.displayName = "Slot"

export const Slot = Object.assign(SlotComponent, { Root: SlotComponent })

/**
 * Radix `asChild` → Base UI `render` for primitives that have a `render` prop.
 * Spread the result before the rest of the props:
 * `<Primitive {...asChildProps(asChild, children)} {...props} />`.
 * With `asChild` the single child element becomes the rendered element, so
 * the primitive's props are merged onto it; without it, children pass through.
 */
export function asChildProps(
  asChild: boolean | undefined,
  children: React.ReactNode
): { render?: React.ReactElement; children?: React.ReactNode } {
  if (asChild && React.isValidElement(children)) return { render: children }
  return { children }
}
