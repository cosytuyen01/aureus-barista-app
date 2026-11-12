import { describe, expect, it } from "vitest"

import manifest from "./image-manifest.json"
import { responsiveImage } from "./responsive-image"

const BACKGROUND = "/images/bg-page.png"

const widthsOf = (srcSet = "") => srcSet.split(", ").map((entry) => Number(entry.match(/ (\d+)w$/)?.[1]))

describe("responsiveImage", () => {
  it("lists device widths up to the source width for full-viewport sizes", () => {
    const [sourceWidth] = manifest.images[BACKGROUND]
    const result = responsiveImage(BACKGROUND, { sizes: "100vw" })

    expect(widthsOf(result?.srcSet)).toEqual([
      ...manifest.deviceSizes.filter((w) => w < sourceWidth),
      Math.min(sourceWidth, 3840),
    ])
    expect(result?.src).toBe(`/_img/images/bg-page.png.${Math.min(sourceWidth, 3840)}.webp`)
    expect(result?.sizes).toBe("100vw")
  })

  it("starts from the smallest viewport share of the first device width", () => {
    const widths = widthsOf(responsiveImage(BACKGROUND, { sizes: "(min-width: 1024px) 55vw, 100vw" })?.srcSet)
    expect(widths[0]).toBe(384)
  })

  it("lists every size for pixel sizes", () => {
    expect(widthsOf(responsiveImage(BACKGROUND, { sizes: "128px" })?.srcSet)[0]).toBe(16)
  })

  it("defaults to device widths and the full viewport without width or sizes", () => {
    const result = responsiveImage(BACKGROUND)
    expect(widthsOf(result?.srcSet)[0]).toBe(manifest.deviceSizes[0])
    expect(result?.sizes).toBe("100vw")
  })

  it("uses 1x and 2x copies for a fixed width without sizes", () => {
    const result = responsiveImage(BACKGROUND, { width: 160 })
    expect(result?.srcSet).toBe(
      "/_img/images/bg-page.png.256.webp 1x, /_img/images/bg-page.png.384.webp 2x"
    )
    expect(result?.sizes).toBeUndefined()
  })

  it("ignores query strings when looking the image up", () => {
    expect(responsiveImage(`${BACKGROUND}?v=2`)).not.toBeNull()
  })

  it("returns null for images without copies", () => {
    expect(responsiveImage("/logo/logo.svg")).toBeNull()
    expect(responsiveImage("https://cdn.example.com/a.png")).toBeNull()
    expect(responsiveImage("/images/missing.png")).toBeNull()
  })
})
