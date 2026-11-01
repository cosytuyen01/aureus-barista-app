#!/usr/bin/env node
// Converts the per-namespace VI/EN JSON dictionaries into Paraglide message
// files. Message keys are the dictionary paths (`auth.session.loggingOut`), so
// error keys thrown by services resolve unchanged.
//
//   node scripts/convert-dictionaries.mjs --in src/lib/i18n/dictionaries --out messages
//
// Refuses to write when two sources map to the same key or the locales do not
// share the same key set.
import fs from "node:fs"
import path from "node:path"

const MESSAGE_SCHEMA = "https://inlang.com/schema/inlang-message-format"

function readArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i]
    const value = argv[i + 1]
    if (!flag?.startsWith("--") || value === undefined) {
      throw new Error(`Usage: node scripts/convert-dictionaries.mjs --in <dir> --out <dir>`)
    }
    args[flag.slice(2)] = value
  }
  if (!args.in || !args.out) throw new Error("Both --in and --out are required")
  return args
}

/** `nav-sections.json` → `navSections`, the property name the app used. */
function namespaceOf(fileName) {
  return fileName.replace(/\.json$/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase())
}

function flatten(tree, prefix, out, source) {
  for (const [key, value] of Object.entries(tree)) {
    const messageKey = `${prefix}.${key}`
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, messageKey, out, source)
      continue
    }
    if (typeof value !== "string") {
      throw new Error(`${source}: "${messageKey}" is not a string`)
    }
    if (out.has(messageKey)) {
      throw new Error(`Key collision: "${messageKey}" from ${source} and ${out.get(messageKey).source}`)
    }
    out.set(messageKey, { value, source })
  }
}

function convertLocale(inDir, locale) {
  const dir = path.join(inDir, locale)
  const messages = new Map()
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const tree = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))
    flatten(tree, namespaceOf(file), messages, `${locale}/${file}`)
  }
  return messages
}

const { in: inDir, out: outDir } = readArgs(process.argv.slice(2))
const locales = fs
  .readdirSync(inDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

const converted = Object.fromEntries(locales.map((locale) => [locale, convertLocale(inDir, locale)]))

const [first, ...rest] = locales
for (const locale of rest) {
  const a = [...converted[first].keys()].sort().join("\n")
  const b = [...converted[locale].keys()].sort().join("\n")
  if (a !== b) throw new Error(`Locales "${first}" and "${locale}" do not share the same keys`)
}

fs.mkdirSync(outDir, { recursive: true })
for (const locale of locales) {
  const body = { $schema: MESSAGE_SCHEMA }
  for (const [key, { value }] of converted[locale]) body[key] = value
  fs.writeFileSync(path.join(outDir, `${locale}.json`), `${JSON.stringify(body, null, 2)}\n`)
  console.log(`${locale}: ${converted[locale].size} messages → ${path.join(outDir, `${locale}.json`)}`)
}
