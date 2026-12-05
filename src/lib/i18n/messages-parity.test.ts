import fs from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { resolveErrorMessage } from "./resolve-error-message"
import { BRAND_COLORS, SIDEBAR_STYLES } from "@/config/appearance"

const ROOT = path.resolve(__dirname, "../../..")

type MessageFile = Record<string, string>

function readMessages(locale: string): MessageFile {
  const raw = JSON.parse(
    fs.readFileSync(path.join(ROOT, "messages", `${locale}.json`), "utf8")
  ) as Record<string, unknown>
  const out: MessageFile = {}
  for (const [key, value] of Object.entries(raw)) {
    if (key === "$schema") continue
    if (typeof value !== "string") {
      throw new Error(`messages/${locale}.json: "${key}" is not a plain string`)
    }
    out[key] = value
  }
  return out
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

const settings = JSON.parse(
  fs.readFileSync(path.join(ROOT, "project.inlang", "settings.json"), "utf8")
) as { baseLocale: string; locales: string[] }

const [base, ...others] = [
  settings.baseLocale,
  ...settings.locales.filter((locale) => locale !== settings.baseLocale),
]
const baseMessages = readMessages(base)

describe.each([base, ...others])("appearance labels in %s", (locale) => {
  it("names every configured brand and sidebar style", () => {
    const messages = readMessages(locale)
    for (const color of BRAND_COLORS) {
      expect(messages[`header.appearance.brands.${color}`]).toEqual(
        expect.any(String)
      )
    }
    for (const style of SIDEBAR_STYLES) {
      expect(messages[`header.appearance.styles.${style}.label`]).toEqual(
        expect.any(String)
      )
      expect(messages[`header.appearance.styles.${style}.description`]).toEqual(
        expect.any(String)
      )
    }
  })
})

describe("locale registry", () => {
  it("locale-meta.json lists exactly the Inlang locales", () => {
    const meta = JSON.parse(
      fs.readFileSync(path.join(ROOT, "src/lib/i18n/locale-meta.json"), "utf8")
    ) as Record<string, { label?: string; short?: string }>
    expect(Object.keys(meta).sort()).toEqual([...settings.locales].sort())
    for (const locale of settings.locales) {
      expect(meta[locale]?.label).toEqual(expect.any(String))
      expect(meta[locale]?.short).toEqual(expect.any(String))
    }
  })
})

describe.each(others)("messages/%s.json", (locale) => {
  const messages = readMessages(locale)

  it(`has exactly the keys of ${base}.json`, () => {
    const missing = Object.keys(baseMessages).filter(
      (key) => !(key in messages)
    )
    const extra = Object.keys(messages).filter((key) => !(key in baseMessages))
    expect({ missing, extra }).toEqual({ missing: [], extra: [] })
  })

  it("uses the same placeholders per key", () => {
    const mismatched = Object.keys(baseMessages)
      .filter((key) => key in messages)
      .filter(
        (key) =>
          placeholders(baseMessages[key]).join(",") !==
          placeholders(messages[key]).join(",")
      )
    expect(mismatched).toEqual([])
  })

  it("has no empty translations", () => {
    expect(
      Object.keys(messages).filter((key) => !messages[key].trim())
    ).toEqual([])
  })
})

describe("resolveErrorMessage", () => {
  it("turns a thrown message key into the base-locale text", () => {
    expect(resolveErrorMessage("errors.unexpected.title")).toBe(
      baseMessages["errors.unexpected.title"]
    )
  })

  it("fills placeholders", () => {
    expect(resolveErrorMessage("users.loaded", { fetched: 3, total: 10 })).toBe(
      baseMessages["users.loaded"]
        .replace("{fetched}", "3")
        .replace("{total}", "10")
    )
  })

  it.each([
    ["unknown key", "users.error.doesNotExist"],
    ["plain sentence", "Network request failed"],
    ["empty", ""],
  ])("returns %s unchanged", (_label, raw) => {
    expect(resolveErrorMessage(raw)).toBe(raw)
  })
})
