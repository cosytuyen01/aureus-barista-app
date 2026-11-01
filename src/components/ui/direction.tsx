import * as React from "react"
import {
  DirectionProvider as DirectionProviderPrimitive,
  useDirection as useDirectionPrimitive,
  type TextDirection,
} from "@base-ui/react/direction-provider"

function DirectionProvider({
  dir,
  direction,
  children,
}: {
  dir?: TextDirection
  direction?: TextDirection
  children?: React.ReactNode
}) {
  return (
    <DirectionProviderPrimitive direction={direction ?? dir}>
      {children}
    </DirectionProviderPrimitive>
  )
}

/** A direction passed by the caller wins over the provider's. */
function useDirection(localDir?: TextDirection): TextDirection {
  const contextDir = useDirectionPrimitive()
  return localDir ?? contextDir
}

export { DirectionProvider, useDirection }
