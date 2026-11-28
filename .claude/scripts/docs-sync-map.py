#!/usr/bin/env python3
"""Map changed source files to the docs that must be reviewed.

Changed set = `git diff --name-status <base>` (default HEAD: staged + unstaged)
plus untracked files. Tests, stories and messages are ignored.

Rules:
  screen spec          a spec in docs/screens/ references the file or a parent directory
  new spec needed      a new src/routes/*.tsx file that no spec references
  route inventory      src/routes/ added/deleted/renamed -> source-inventory, screens README, screen-business-map
  reuse catalog        new file or export line change in src/components|hooks|lib|layouts
  api index            change in a services/ file or *-service.ts

Usage:
  python3 .claude/scripts/docs-sync-map.py              # vs HEAD + untracked
  python3 .claude/scripts/docs-sync-map.py --base main  # whole branch
  python3 .claude/scripts/docs-sync-map.py --quiet      # exit 1 if docs need review, no output
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC_DIR = ROOT / "docs" / "screens"
ROUTE_DOCS = ["docs/source-inventory.md", "docs/screens/README.md", "docs/screens/screen-business-map.md"]
CATALOG = "docs/design-patterns/reuse-catalog.md"
API_INDEX = "docs/api-reference-index.md"
SHARED_PREFIXES = ("src/components/", "src/hooks/", "src/lib/", "src/layouts/")
IGNORED = re.compile(r"(\.test\.|\.spec\.|\.stories\.|/__tests__/|^src/paraglide/|routeTree\.gen\.ts$)")
SRC_REF = re.compile(r"`(src/[^`\s:#*{}<>…]+?)(?::\d+(?:-\d+)?)?`")
EXPORT_LINE = re.compile(r"^[+-](?![+-])\s*export\b", re.MULTILINE)


def git(*args: str) -> str:
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    if result.returncode != 0:
        raise SystemExit(f"git {' '.join(args)} failed: {result.stderr.strip()}")
    return result.stdout


def changed_files(base: str) -> dict[str, str]:
    changes: dict[str, str] = {}
    for line in git("diff", "--name-status", "-M", base).splitlines():
        parts = line.split("\t")
        status = parts[0][0]
        if status == "R":
            changes[parts[1]] = "D"
            changes[parts[2]] = "A"
        else:
            changes[parts[-1]] = status
    for path in git("ls-files", "--others", "--exclude-standard").splitlines():
        changes.setdefault(path, "A")
    return changes


def spec_references() -> dict[str, set[str]]:
    refs: dict[str, set[str]] = {}
    for spec in sorted(SPEC_DIR.glob("*.md")):
        text = spec.read_text(encoding="utf-8")
        refs[spec.relative_to(ROOT).as_posix()] = {match.rstrip("/") for match in SRC_REF.findall(text)}
    return refs


def specs_for(path: str, refs: dict[str, set[str]]) -> list[str]:
    hits = []
    for spec, paths in refs.items():
        if any(path == ref or path.startswith(ref + "/") for ref in paths):
            hits.append(spec)
    return hits


def export_lines_changed(path: str, base: str) -> bool:
    return bool(EXPORT_LINE.search(git("diff", base, "--", path)))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base", default="HEAD", help="git ref to diff against (default: HEAD)")
    parser.add_argument("--quiet", action="store_true", help="no output; exit 1 when docs need review")
    args = parser.parse_args()

    changes = changed_files(args.base)
    docs_changed = sorted(p for p in changes if p.startswith("docs/"))
    src_changes = {p: s for p, s in changes.items() if p.startswith("src/") and not IGNORED.search(p)}
    refs = spec_references()

    reasons: dict[str, list[str]] = defaultdict(list)
    unmapped: list[str] = []

    for path, status in sorted(src_changes.items()):
        mapped = False
        for spec in specs_for(path, refs):
            reasons[spec].append(f"{status} {path}")
            mapped = True
        if path.startswith("src/routes/") and status in {"A", "D"}:
            for doc in ROUTE_DOCS:
                reasons[doc].append(f"{status} {path} (route)")
            if status == "A" and path.endswith(".tsx") and not specs_for(path, refs):
                reasons["NEW SPEC (docs/design-patterns/screen-spec-template.md)"].append(path)
            mapped = True
        if path.startswith(SHARED_PREFIXES) and (status == "A" or status == "D" or export_lines_changed(path, args.base)):
            reasons[CATALOG].append(f"{status} {path} (export)")
            mapped = True
        if "/services/" in path or path.endswith("-service.ts"):
            reasons[API_INDEX].append(f"{status} {path} (service)")
            mapped = True
        if not mapped:
            unmapped.append(f"{status} {path}")

    if args.quiet:
        return 1 if reasons else 0

    print(f"Base: {args.base} · {len(src_changes)} file src đổi · {len(docs_changed)} file docs đã đổi\n")
    if not reasons:
        print("Không có tài liệu nào cần xem lại.")
    else:
        print("| Tài liệu cần xem | Đã sửa? | File code |")
        print("|---|---|---|")
        for doc in sorted(reasons):
            touched = "✅" if doc in docs_changed else "—"
            files = "<br>".join(f"`{item}`" for item in reasons[doc])
            print(f"| `{doc}` | {touched} | {files} |")
    if unmapped:
        print("\nKhông map vào tài liệu nào (tự quyết có cần ghi không):")
        for item in unmapped:
            print(f"- `{item}`")
    return 0


if __name__ == "__main__":
    sys.exit(main())
