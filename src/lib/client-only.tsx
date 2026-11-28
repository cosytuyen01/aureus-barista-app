import { ClientOnly } from "@tanstack/react-router"
import {
  lazy,
  Suspense,
  type ComponentType,
  type ReactNode,
} from "react"

type Loaded<P> = ComponentType<P> | { default: ComponentType<P> }

type ClientOnlyOptions = {
  /** Kept for call sites written for `next/dynamic`; rendering is always client-only. */
  ssr?: false
  /** Shown during SSR, before hydration and while the chunk loads. */
  loading?: () => ReactNode
}

/**
 * Code-split component that renders only in the browser — the replacement for
 * `next/dynamic(loader, { ssr: false })`. The loader may resolve to a module
 * with a default export or to the component itself, as with `next/dynamic`.
 * For browser-only libraries (Leaflet, Agentation) and heavy overlays that
 * should not enter the server render.
 */
export function clientOnly<P extends object>(
  loader: () => Promise<Loaded<P>>,
  options: ClientOnlyOptions = {}
): ComponentType<P> {
  const LazyComponent = lazy(async () => {
    const loaded = await loader()
    return {
      default:
        typeof loaded === "object" && loaded !== null && "default" in loaded
          ? loaded.default
          : (loaded as ComponentType<P>),
    }
  })

  function ClientOnlyComponent(props: P) {
    const fallback = options.loading ? options.loading() : null
    return (
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}>
          <LazyComponent {...props} />
        </Suspense>
      </ClientOnly>
    )
  }

  return ClientOnlyComponent
}
