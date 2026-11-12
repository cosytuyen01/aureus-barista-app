#!/usr/bin/env node
/**
 * Build-time replacement for the `next/image` optimizer: writes WebP copies of
 * every raster image under `public/images` and `public/logo` at the widths
 * `next/image` uses by default (never wider than the source), quality 75, to
 * `public/_img/<path with extension>.<width>.webp` (gitignored; the source
 * extension stays in the name because `vime_logo.png` and `vime_logo.jpg` are
 * different images). `AppImage` builds `srcset`
 * from `src/lib/image/image-manifest.json` (committed), which this script
 * rewrites: source width and height per public path.
 *
 * Runs before `vite dev` and `vite build`; unchanged sources are skipped, so
 * repeat runs take a moment. `--check` exits 1 when the manifest is stale.
 *   node scripts/build-responsive-images.mjs [--check]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import sharp from "sharp"

const ROOT = process.cwd()
const PUBLIC_DIR = path.join(ROOT, "public")
const SOURCE_DIRS = ["images", "logo"]
const OUTPUT_DIR = path.join(PUBLIC_DIR, "_img")
const MANIFEST = path.join(ROOT, "src/lib/image/image-manifest.json")
const RASTER = /\.(png|jpe?g|webp)$/i
/** `next/image` defaults; `AppImage` picks among them the same way. */
const IMAGE_SIZES = [16, 32, 48, 64, 96, 128, 256, 384]
const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840]
const WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES]
const QUALITY = 75
const CHECK = process.argv.includes("--check")

function listImages(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return listImages(full)
    return RASTER.test(entry.name) ? [full] : []
  })
}

/** Widths below the source width, then the source width itself (capped). */
function widthsFor(sourceWidth) {
  const capped = Math.min(sourceWidth, WIDTHS.at(-1))
  return [...WIDTHS.filter((width) => width < capped), capped]
}

const variantPath = (publicPath, width) => path.join(OUTPUT_DIR, `${publicPath}.${width}.webp`)

async function processImage(file) {
  const publicPath = `/${path.relative(PUBLIC_DIR, file).split(path.sep).join("/")}`
  const { width, height } = await sharp(file).metadata()
  if (!width || !height) throw new Error(`no dimensions for ${publicPath}`)
  if (CHECK) return [publicPath, [width, height]]

  const sourceTime = statSync(file).mtimeMs
  let written = 0
  for (const target of widthsFor(width)) {
    const output = variantPath(publicPath, target)
    if (existsSync(output) && statSync(output).mtimeMs >= sourceTime) continue
    mkdirSync(path.dirname(output), { recursive: true })
    await sharp(file).resize({ width: target, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(output)
    written++
  }
  return [publicPath, [width, height], written]
}

async function inPool(items, limit, task) {
  const results = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await task(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

const started = Date.now()
const files = SOURCE_DIRS.flatMap((dir) => listImages(path.join(PUBLIC_DIR, dir))).sort()
const results = await inPool(files, Math.max(1, Math.min(4, os.cpus().length - 1)), processImage)
// One image per line keeps the committed manifest's diffs readable.
const serialized = [
  "{",
  `  "imageSizes": ${JSON.stringify(IMAGE_SIZES)},`,
  `  "deviceSizes": ${JSON.stringify(DEVICE_SIZES)},`,
  '  "images": {',
  results.map(([publicPath, size]) => `    ${JSON.stringify(publicPath)}: ${JSON.stringify(size)}`).join(",\n"),
  "  }",
  "}",
  "",
].join("\n")

if (CHECK) {
  const current = existsSync(MANIFEST) ? readFileSync(MANIFEST, "utf8") : ""
  if (current !== serialized) {
    console.error("image manifest is stale: run node scripts/build-responsive-images.mjs")
    process.exit(1)
  }
  console.log(`image manifest up to date (${files.length} images)`)
} else {
  mkdirSync(path.dirname(MANIFEST), { recursive: true })
  if (!existsSync(MANIFEST) || readFileSync(MANIFEST, "utf8") !== serialized) writeFileSync(MANIFEST, serialized)
  const written = results.reduce((sum, [, , count]) => sum + count, 0)
  console.log(`responsive images: ${files.length} sources, ${written} variants written in ${Date.now() - started} ms`)
}
