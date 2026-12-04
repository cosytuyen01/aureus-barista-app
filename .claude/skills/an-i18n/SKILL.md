---
name: an-i18n
description: "Manage product UI locales. Use when the user wants to list, add, translate, or remove a product language (Vietnamese, English, Chinese, …). Reads project.inlang/settings.json as the only locale list. Commands: status, add, sync, remove."
argument-hint: "status | add <locale> | sync <locale> | remove <locale>"
---

# Product locales

The product language list is **one** place: `baseLocale` and `locales` in `project.inlang/settings.json`. Switcher labels are `src/lib/i18n/locale-meta.json`. Copy is `messages/{locale}.json`. Table chrome is `src/lib/table/localization/{locale}.ts`.

Do not invent a second list. Do not create `messages/<locale>.json` for a code that is not in `locales`. If `locales` is only the base locale, write that file only — do not add English or any other language.

New user-facing copy in the same change goes into **every** `messages/{locale}.json` in that list. Placeholders `{name}` stay identical across locales.

## Commands

Run from the repo root:

```bash
python3 .claude/skills/an-i18n/scripts/locales.py status
python3 .claude/skills/an-i18n/scripts/locales.py add zh --label "中文" --short ZH --write
python3 .claude/skills/an-i18n/scripts/locales.py sync zh
python3 .claude/skills/an-i18n/scripts/locales.py remove en --write
```

`add` and `remove` print a dry-run until `--write`. Never remove `baseLocale`.

## Add a language

1. `add <locale> --label --short --write`. This appends one code, copies the base message file, copies the base table-chrome file, and regenerates `by-locale.ts`.
2. `sync <locale>`. The script reports missing keys, extra keys, placeholder mismatches, and strings still copied from the base (Vietnamese diacritics, or CJK left in a non-Chinese locale).
3. Translate those message values and the strings in `src/lib/table/localization/<locale>.ts`. Keep the same keys and the same `{placeholders}`. Do not add keys the base file does not have.
4. `sync <locale>` again until `missing`, `extra`, and `placeholder_mismatch` are 0. `untranslated` should be 0 except strings that are intentionally identical and contain no Vietnamese or CJK letters (the script does not flag those).
5. `pnpm i18n:compile`, then `pnpm exec vitest run src/lib/i18n/messages-parity.test.ts`.

`--label` is the language's own name (`Tiếng Việt`, `English`, `中文`). It does not go through `messages/*.json`.

## Remove a language

1. Confirm the locale with the user. Refuse `baseLocale`.
2. `remove <locale> --write`.
3. `pnpm i18n:compile` and `pnpm exec tsc --noEmit`.
4. Do not leave imports of the deleted table file or a `messages/<locale>.json` behind.

## While building features

Read `settings.json` before editing copy. Update each listed message file. Skip locales that are not listed.
