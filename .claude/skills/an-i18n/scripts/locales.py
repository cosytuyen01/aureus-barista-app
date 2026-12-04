#!/usr/bin/env python3
"""Product locales: status, add, sync report, remove.

Source of truth for which languages the product ships:
  project.inlang/settings.json  →  baseLocale + locales

Labels for the switcher live in src/lib/i18n/locale-meta.json.
Message files are messages/{locale}.json.
Table chrome files are src/lib/table/localization/{locale}.ts.

Usage:
  python3 .claude/skills/an-i18n/scripts/locales.py status
  python3 .claude/skills/an-i18n/scripts/locales.py add zh --label 中文 --short ZH [--write]
  python3 .claude/skills/an-i18n/scripts/locales.py sync zh
  python3 .claude/skills/an-i18n/scripts/locales.py remove en [--write]
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
SETTINGS = ROOT / "project.inlang" / "settings.json"
META = ROOT / "src" / "lib" / "i18n" / "locale-meta.json"
MESSAGES = ROOT / "messages"
TABLE_DIR = ROOT / "src" / "lib" / "table" / "localization"
REGISTRY = TABLE_DIR / "by-locale.ts"

LOCALE_RE = re.compile(r"^[a-z]{2,3}$")
# Giữ cùng ngoại lệ với src/lib/i18n/messages-parity.test.ts.
PLACEHOLDER_EXCEPTIONS = {"farmers.form.editTitle", "roles.form.title"}
PLACEHOLDER_RE = re.compile(r"\{(\w+)\}")
# Vietnamese letters that Latin-script locales do not share with an untranslated copy.
VI_MARK = re.compile(
    r"[ăâêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵđ"
    r"ĂÂÊÔƠƯÁÀẢÃẠẮẰẲẴẶẤẦẨẪẬÉÈẺẼẸẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌỐỒỔỖỘỚỜỞỠỢÚÙỦŨỤỨỪỬỮỰÝỲỶỸỴĐ]"
)
CJK_MARK = re.compile(r"[\u3400-\u9fff]")


def die(message: str) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(1)


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def load_settings() -> dict:
    settings = read_json(SETTINGS)
    locales = settings.get("locales")
    base = settings.get("baseLocale")
    if not isinstance(locales, list) or not locales or not isinstance(base, str):
        die(f"{SETTINGS}: cần baseLocale và locales")
    if base not in locales:
        die(f"{SETTINGS}: baseLocale '{base}' không nằm trong locales")
    return settings


def export_name(locale: str) -> str:
    return "tableLocalization" + locale.capitalize()


def message_path(locale: str) -> Path:
    return MESSAGES / f"{locale}.json"


def read_messages(locale: str) -> dict[str, str]:
    path = message_path(locale)
    if not path.exists():
        die(f"thiếu {path.relative_to(ROOT)}")
    raw = read_json(path)
    out: dict[str, str] = {}
    for key, value in raw.items():
        if key == "$schema":
            continue
        if not isinstance(value, str):
            die(f"{path.name}: '{key}' không phải chuỗi")
        out[key] = value
    return out


def placeholders(text: str) -> list[str]:
    return sorted(PLACEHOLDER_RE.findall(text))


def looks_untranslated(base_locale: str, base_value: str, target: str) -> bool:
    if target == base_locale or not base_value.strip():
        return False
    if base_locale == "vi" and VI_MARK.search(base_value):
        return True
    if CJK_MARK.search(base_value) and not target.startswith("zh"):
        return True
    return False


def analyze(target: str, settings: dict) -> dict:
    base = settings["baseLocale"]
    if target not in settings["locales"]:
        die(f"'{target}' chưa có trong project.inlang/settings.json")
    base_messages = read_messages(base)
    target_messages = read_messages(target)
    missing = [key for key in base_messages if key not in target_messages]
    extra = [key for key in target_messages if key not in base_messages]
    mismatched = [
        key
        for key in base_messages
        if key not in PLACEHOLDER_EXCEPTIONS
        and key in target_messages
        and placeholders(base_messages[key]) != placeholders(target_messages[key])
    ]
    untranslated = [
        key
        for key, value in base_messages.items()
        if key in target_messages
        and target_messages[key] == value
        and looks_untranslated(base, value, target)
    ]
    return {
        "base": base,
        "target": target,
        "base_count": len(base_messages),
        "target_count": len(target_messages),
        "missing": missing,
        "extra": extra,
        "placeholder_mismatch": mismatched,
        "untranslated": untranslated,
    }


def print_analysis(report: dict, limit: int = 40) -> None:
    print(f"base: {report['base']} ({report['base_count']} keys)")
    print(f"target: {report['target']} ({report['target_count']} keys)")
    print(f"missing: {len(report['missing'])}")
    print(f"extra: {len(report['extra'])}")
    print(f"placeholder_mismatch: {len(report['placeholder_mismatch'])}")
    print(f"untranslated: {len(report['untranslated'])}")
    for name in ("missing", "extra", "placeholder_mismatch", "untranslated"):
        keys = report[name]
        if not keys:
            continue
        print(f"--- {name} ---")
        for key in keys[:limit]:
            print(key)
        if len(keys) > limit:
            print(f"... +{len(keys) - limit}")


def write_registry(settings: dict) -> None:
    present = [locale for locale in settings["locales"] if (TABLE_DIR / f"{locale}.ts").exists()]
    missing = [locale for locale in settings["locales"] if locale not in present]
    if not present:
        die("không có file table localization nào để dựng registry")
    lines = [
        "/**",
        " * Sinh bởi `.claude/skills/an-i18n/scripts/locales.py`. Đừng sửa tay.",
        " */",
        'import type { TableLocalization } from "@/types/table";',
    ]
    for locale in present:
        lines.append(f'import {{ {export_name(locale)} }} from "./{locale}";')
    lines.append("")
    lines.append("export const tableLocalizationByLocale: Record<string, TableLocalization> = {")
    for locale in present:
        lines.append(f"  {locale}: {export_name(locale)},")
    lines.append("};")
    lines.append("")
    fallback = "en" if "en" in present else settings["baseLocale"]
    if fallback not in present:
        fallback = present[0]
    lines.append(
        "/** Tiếng Anh nếu còn file `en`, không thì locale gốc. Giữ hành vi bảng khi chưa có provider. */"
    )
    lines.append(f"export const fallbackTableLocalization = tableLocalizationByLocale.{fallback};")
    lines.append("")
    REGISTRY.write_text("\n".join(lines), encoding="utf-8")
    if missing:
        print("table localization thiếu file: " + ", ".join(missing))


def copy_table_file(base: str, locale: str) -> None:
    source = TABLE_DIR / f"{base}.ts"
    target = TABLE_DIR / f"{locale}.ts"
    if not source.exists():
        print(f"bỏ qua table localization: không có {source.relative_to(ROOT)}")
        return
    text = source.read_text(encoding="utf-8")
    old = export_name(base)
    new = export_name(locale)
    if old not in text:
        die(f"{source.name}: không thấy export {old}")
    text = text.replace(old, new)
    note = (
        f"/**\n * Bản '{locale}', sao từ locale gốc '{base}' khi thêm ngôn ngữ.\n"
        " * Dịch các chuỗi trong file này khi chạy sync.\n */\n"
    )
    target.write_text(note + text, encoding="utf-8")


def cmd_status(_: argparse.Namespace) -> None:
    settings = load_settings()
    meta = read_json(META) if META.exists() else {}
    print(f"base: {settings['baseLocale']}")
    print("locales: " + ", ".join(settings["locales"]))
    for locale in settings["locales"]:
        path = message_path(locale)
        label = meta.get(locale, {})
        flag = "ok" if path.exists() else "THIẾU messages"
        short = label.get("short", "?") if isinstance(label, dict) else "?"
        table = "table" if (TABLE_DIR / f"{locale}.ts").exists() else "không có table file"
        print(f"  {locale} ({short}): {flag}, {table}")
    extra_meta = sorted(set(meta) - set(settings["locales"]))
    if extra_meta:
        print("locale-meta thừa: " + ", ".join(extra_meta))


def cmd_sync(args: argparse.Namespace) -> None:
    report = analyze(args.locale, load_settings())
    print_analysis(report)
    if report["missing"] or report["extra"] or report["placeholder_mismatch"]:
        raise SystemExit(1)


def cmd_add(args: argparse.Namespace) -> None:
    locale = args.locale
    if not LOCALE_RE.match(locale):
        die("locale phải là 2–3 chữ thường, ví dụ vi, en, zh")
    settings = load_settings()
    if locale in settings["locales"]:
        die(f"'{locale}' đã có trong settings")
    if not args.label or not args.short:
        die("add cần --label và --short (tên ngôn ngữ bằng chính ngôn ngữ đó)")
    print(f"sẽ thêm '{locale}' ({args.short} / {args.label})")
    print(f"  + {SETTINGS.relative_to(ROOT)} locales")
    print(f"  + {META.relative_to(ROOT)}")
    print(f"  + messages/{locale}.json (sao từ {settings['baseLocale']})")
    print(f"  + src/lib/table/localization/{locale}.ts (sao từ {settings['baseLocale']})")
    print("  + src/lib/table/localization/by-locale.ts")
    if not args.write:
        print("dry-run — thêm --write để ghi")
        return
    base = settings["baseLocale"]
    shutil.copyfile(message_path(base), message_path(locale))
    settings["locales"].append(locale)
    write_json(SETTINGS, settings)
    meta = read_json(META) if META.exists() else {}
    meta[locale] = {"label": args.label, "short": args.short}
    write_json(META, meta)
    copy_table_file(base, locale)
    write_registry(settings)
    print("đã ghi. Bước tiếp: dịch messages và file table, rồi chạy sync lại.")
    print(f"  python3 .claude/skills/an-i18n/scripts/locales.py sync {locale}")
    print("  pnpm i18n:compile")


def cmd_remove(args: argparse.Namespace) -> None:
    locale = args.locale
    settings = load_settings()
    if locale == settings["baseLocale"]:
        die(f"không gỡ locale gốc '{locale}'")
    if locale not in settings["locales"]:
        die(f"'{locale}' không có trong settings")
    targets = [
        message_path(locale),
        TABLE_DIR / f"{locale}.ts",
    ]
    print(f"sẽ gỡ '{locale}'")
    print(f"  - locales trong {SETTINGS.relative_to(ROOT)}")
    print(f"  - {META.relative_to(ROOT)}")
    for path in targets:
        mark = "xoá" if path.exists() else "không có file"
        print(f"  - {path.relative_to(ROOT)} ({mark})")
    print("  - dựng lại by-locale.ts")
    if not args.write:
        print("dry-run — thêm --write để ghi")
        return
    settings["locales"] = [item for item in settings["locales"] if item != locale]
    write_json(SETTINGS, settings)
    if META.exists():
        meta = read_json(META)
        meta.pop(locale, None)
        write_json(META, meta)
    for path in targets:
        if path.exists():
            path.unlink()
    write_registry(settings)
    print("đã gỡ. Chạy pnpm i18n:compile rồi pnpm exec tsc --noEmit.")


def cmd_registry(args: argparse.Namespace) -> None:
    settings = load_settings()
    if not args.write:
        print(f"sẽ ghi {REGISTRY.relative_to(ROOT)} — thêm --write để ghi")
        return
    write_registry(settings)
    print(f"đã ghi {REGISTRY.relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Quản lý locale sản phẩm")
    sub = parser.add_subparsers(dest="command", required=True)

    status = sub.add_parser("status")
    status.set_defaults(func=cmd_status)

    add = sub.add_parser("add")
    add.add_argument("locale")
    add.add_argument("--label", required=True)
    add.add_argument("--short", required=True)
    add.add_argument("--write", action="store_true")
    add.set_defaults(func=cmd_add)

    sync = sub.add_parser("sync")
    sync.add_argument("locale")
    sync.set_defaults(func=cmd_sync)

    remove = sub.add_parser("remove")
    remove.add_argument("locale")
    remove.add_argument("--write", action="store_true")
    remove.set_defaults(func=cmd_remove)

    registry = sub.add_parser("registry")
    registry.add_argument("--write", action="store_true")
    registry.set_defaults(func=cmd_registry)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
