import type { ComponentProps } from "react"

import { responsiveImage } from "@/lib/image/responsive-image"

export type AppImageProps = Omit<ComponentProps<"img">, "src" | "srcSet" | "alt"> & {
  src: string
  /** Required: `""` for decorative images. */
  alt: string
}

/**
 * `<img>` that serves the WebP copies `scripts/build-responsive-images.mjs`
 * generates for files in `public/images` and `public/logo`, with `srcset` and
 * `sizes` chosen as `next/image` did. Other sources (API URLs, data URIs)
 * render as given. React preloads `fetchPriority="high"` images, srcset
 * included, from the document head.
 */
export function AppImage({ src, alt, sizes, width, ...props }: AppImageProps) {
  const responsive = responsiveImage(src, {
    width: typeof width === "number" ? width : undefined,
    sizes,
  })

  return (
    <img
      {...props}
      alt={alt}
      width={width}
      src={responsive?.src ?? src}
      srcSet={responsive?.srcSet}
      sizes={responsive?.sizes ?? sizes}
    />
  )
}
