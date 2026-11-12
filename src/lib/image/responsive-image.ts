import manifest from "./image-manifest.json"

/** Written by `scripts/build-responsive-images.mjs`: copies live at `/_img/<path>.<width>.webp`. */
const VARIANT_ROOT = "/_img"
const DEVICE_SIZES: readonly number[] = manifest.deviceSizes
const ALL_SIZES: readonly number[] = [...manifest.imageSizes, ...manifest.deviceSizes].sort((a, b) => a - b)
const IMAGES: Readonly<Record<string, readonly number[]>> = manifest.images
const VIEWPORT_WIDTH = /(^|\s)(1?\d?\d)vw/g

export type ResponsiveImageAttributes = {
  src: string
  srcSet: string
  sizes?: string
}

function variantUrl(pathname: string, width: number): string {
  return `${VARIANT_ROOT}${pathname}.${width}.webp`
}

/**
 * Candidate widths as `next/image` lists them: with `vw` sizes, from the
 * smallest device width times the smallest viewport share; with other sizes,
 * all; with neither sizes nor a fixed width, device widths only.
 */
function candidateWidths(sizes: string | undefined): readonly number[] {
  if (sizes === undefined) return DEVICE_SIZES
  const shares = [...sizes.matchAll(VIEWPORT_WIDTH)].map((match) => Number(match[2]))
  if (shares.length === 0) return ALL_SIZES
  const smallest = DEVICE_SIZES[0] * Math.min(...shares) * 0.01
  return ALL_SIZES.filter((width) => width >= smallest)
}

/**
 * Copies never exceed the source: candidates at or above the source width
 * collapse into the source width, as the optimizer never upscaled.
 */
function availableWidths(candidates: readonly number[], sourceWidth: number): number[] {
  const capped = Math.min(sourceWidth, ALL_SIZES[ALL_SIZES.length - 1])
  return [...candidates.filter((width) => width < capped), capped]
}

/**
 * `srcset` for a public image the build made WebP copies of, picked the way
 * `next/image` did: with `sizes` (or no fixed width) `w` descriptors over the
 * candidate widths; with a fixed `width` and no `sizes`, the copies for 1x and 2x.
 * `null` when there are no copies (remote URLs, data URIs, unknown files).
 */
export function responsiveImage(
  src: string,
  { width, sizes }: { width?: number; sizes?: string } = {}
): ResponsiveImageAttributes | null {
  const pathname = src.split(/[?#]/)[0]
  const source = IMAGES[pathname]
  if (!source) return null

  if (sizes !== undefined || width === undefined) {
    const widths = availableWidths(candidateWidths(sizes), source[0])
    return {
      src: variantUrl(pathname, widths[widths.length - 1]),
      srcSet: widths.map((w) => `${variantUrl(pathname, w)} ${w}w`).join(", "),
      sizes: sizes ?? "100vw",
    }
  }

  const widths = availableWidths(ALL_SIZES, source[0])
  const largest = widths[widths.length - 1]
  const pick = (target: number) => widths.find((w) => w >= target) ?? largest
  const densities = [...new Set([pick(width), pick(width * 2)])]
  return {
    src: variantUrl(pathname, densities[densities.length - 1]),
    srcSet: densities.map((w, index) => `${variantUrl(pathname, w)} ${index + 1}x`).join(", "),
  }
}
