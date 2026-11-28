#!/usr/bin/env python3
"""Check screen specs and the reuse catalog against live code.

Errors (exit 1):
  - path       backticked `src/...` path does not exist
  - line       `path:N` points past the end of the file
  - export     component/type/hook name in an Export/Dùng column is declared nowhere in src/
  - link       relative markdown link does not resolve
  - commit     "Đối chiếu code tới commit `sha`" is not a known commit
Warnings (exit 0):
  - stale      (--stale) a referenced file changed after the spec's checked commit
  - export     (--strict) name declared in src/ but not in the row's "Đường dẫn" paths

Usage:
  python3 .claude/scripts/check-screen-specs.py                 # all specs + reuse catalog
  python3 .claude/scripts/check-screen-specs.py docs/screens/<slug>.md
  python3 .claude/scripts/check-screen-specs.py --stale
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_TARGETS = ["docs/screens", "docs/design-patterns/reuse-catalog.md"]
EXPORT_HEADERS = {"export", "dùng"}
SOURCE_SUFFIXES = {".ts", ".tsx", ".js", ".jsx", ".cjs", ".mjs"}

BACKTICK = re.compile(r"`([^`\n]+)`")
SRC_PATH = re.compile(r"^(src/[^\s:#]+?)(?::(\d+)(?:-(\d+))?)?$")
# Export cells also mention props/fields (`href`, `onClose`); only component, type and hook names are checked.
CHECKED_NAME = re.compile(r"^(?:[A-Z][A-Za-z0-9_]*|use[A-Z][A-Za-z0-9_]*|create[A-Z][A-Za-z0-9_]*|define[A-Z][A-Za-z0-9_]*)$")
DECLARATION = re.compile(
    r"\b(?:function\*?|const|let|var|class|type|interface|enum|namespace)\s+([A-Za-z_$][A-Za-z0-9_$]*)"
    r"|\bexport\s*(?:type\s*)?\{([^}]*)\}"
)
MD_LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
CHECKED_COMMIT = re.compile(r"Đối chiếu code tới commit `([0-9a-f]{7,40})`")


def git(*args: str) -> str:
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    return result.stdout if result.returncode == 0 else ""


def collect_targets(args: list[str]) -> list[Path]:
    files: list[Path] = []
    for raw in args or DEFAULT_TARGETS:
        path = (ROOT / raw).resolve()
        if path.is_dir():
            files.extend(sorted(path.glob("*.md")))
        elif path.suffix == ".md" and path.exists():
            files.append(path)
        else:
            print(f"skip: {raw} (not a markdown file or directory)", file=sys.stderr)
    return files


def split_row(line: str) -> list[str] | None:
    stripped = line.strip()
    if not stripped.startswith("|") or not stripped.endswith("|"):
        return None
    return [cell.strip() for cell in stripped[1:-1].split("|")]


def is_separator(cells: list[str]) -> bool:
    return all(re.fullmatch(r":?-{2,}:?", cell) for cell in cells if cell)


def source_files(path: Path) -> list[Path]:
    if path.is_file():
        return [path]
    return [p for p in path.rglob("*") if p.suffix in SOURCE_SUFFIXES and p.is_file()]


_declaration_cache: dict[Path, str] = {}
_src_index: dict[str, set[str]] | None = None


def declared_anywhere(name: str) -> bool:
    global _src_index
    if _src_index is None:
        _src_index = {}
        for path in source_files(ROOT / "src"):
            for single, group in DECLARATION.findall(read_source(path)):
                names = [single] if single else re.findall(r"(?:\bas\s+)?\b([A-Za-z_$][A-Za-z0-9_$]*)\b", group)
                for found in names:
                    _src_index.setdefault(found, set()).add(path.as_posix())
    return name in _src_index


def read_source(path: Path) -> str:
    if path not in _declaration_cache:
        _declaration_cache[path] = path.read_text(encoding="utf-8", errors="ignore")
    return _declaration_cache[path]


def declares(paths: list[Path], name: str) -> bool:
    escaped = re.escape(name)
    pattern = re.compile(
        rf"(?:\b(?:function\*?|const|let|var|class|type|interface|enum|namespace)\s+{escaped}\b)"
        rf"|(?:\bexport\s*(?:type\s*)?\{{[^}}]*\b{escaped}\b[^}}]*\}})"
        rf"|(?:\bexport\s+\*\s+as\s+{escaped}\b)"
    )
    return any(pattern.search(read_source(p)) for p in paths)


def src_refs(text: str) -> list[tuple[str, int | None, int | None]]:
    refs = []
    for token in BACKTICK.findall(text):
        token = token.strip()
        if any(ch in token for ch in "*{}<>…") or " " in token:
            continue
        match = SRC_PATH.match(token)
        if match:
            start = int(match.group(2)) if match.group(2) else None
            end = int(match.group(3)) if match.group(3) else None
            refs.append((match.group(1).rstrip("/"), start, end))
    return refs


def check_file(spec: Path, problems: list[tuple[str, str, int, str]], stale: bool, strict: bool) -> None:
    rel = spec.relative_to(ROOT).as_posix()
    lines = spec.read_text(encoding="utf-8").splitlines()
    export_col: int | None = None
    path_col: int | None = None
    referenced: set[str] = set()
    checked_commit: str | None = None

    for number, line in enumerate(lines, start=1):
        for path, start, end in src_refs(line):
            target = ROOT / path
            if not target.exists():
                problems.append(("error", rel, number, f"path: `{path}` không tồn tại"))
                continue
            referenced.add(path)
            last = max(filter(None, [start, end]), default=None)
            if last and target.is_file():
                total = len(read_source(target).splitlines())
                if last > total:
                    problems.append(("error", rel, number, f"line: `{path}:{last}` vượt quá {total} dòng"))

        for link in MD_LINK.findall(line):
            if re.match(r"^[a-z]+:", link) or link.startswith("#"):
                continue
            target = (spec.parent / link.split("#", 1)[0]).resolve()
            if not target.exists():
                problems.append(("error", rel, number, f"link: `{link}` không mở được"))

        commit_match = CHECKED_COMMIT.search(line)
        if commit_match:
            checked_commit = commit_match.group(1)
            if not git("rev-parse", "HEAD"):
                continue  # no git history (fresh copy): nothing to compare
            exists = subprocess.run(
                ["git", "cat-file", "-e", f"{checked_commit}^{{commit}}"], cwd=ROOT, capture_output=True
            ).returncode == 0
            if not exists:
                problems.append(("error", rel, number, f"commit: `{checked_commit}` không có trong repo"))
                checked_commit = None

        cells = split_row(line)
        if cells is None:
            export_col = None
            continue
        if is_separator(cells):
            continue
        headers = [cell.lower() for cell in cells]
        header_hit = next((i for i, h in enumerate(headers) if h in EXPORT_HEADERS), None)
        if header_hit is not None and not BACKTICK.search(line):
            export_col = header_hit
            path_col = next((i for i, h in enumerate(headers) if h == "đường dẫn"), None)
            continue
        if export_col is None or export_col >= len(cells):
            continue
        path_cells = [cells[path_col]] if path_col is not None and path_col < len(cells) else cells
        row_paths = [ROOT / p for cell in path_cells for p, _, _ in src_refs(cell) if (ROOT / p).exists()]
        if not row_paths:
            continue
        candidates = [p for row_path in row_paths for p in source_files(row_path)]
        for name in BACKTICK.findall(cells[export_col]):
            name = name.strip()
            if not CHECKED_NAME.match(name) or declares(candidates, name):
                continue
            if not declared_anywhere(name):
                problems.append(("error", rel, number, f"export: `{name}` không khai báo ở đâu trong src/"))
            elif strict:
                shown = ", ".join(p.relative_to(ROOT).as_posix() for p in row_paths)
                problems.append(("warn", rel, number, f"export: `{name}` khai báo ở file khác, không phải {shown}"))

    if stale and checked_commit and referenced:
        changed = git("diff", "--name-only", checked_commit, "--", *sorted(referenced)).split()
        for path in changed:
            problems.append(("warn", rel, 0, f"stale: `{path}` đổi sau commit `{checked_commit}`"))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("targets", nargs="*", help="spec files or directories (default: docs/screens + reuse catalog)")
    parser.add_argument("--strict", action="store_true", help="warn when an export is declared outside the row's paths")
    parser.add_argument("--stale", action="store_true", help="warn when referenced files changed after the checked commit")
    args = parser.parse_args()

    targets = collect_targets(args.targets)
    problems: list[tuple[str, str, int, str]] = []
    for spec in targets:
        check_file(spec, problems, args.stale, args.strict)

    for level, rel, number, message in problems:
        location = f"{rel}:{number}" if number else rel
        print(f"{level.upper():5} {location}  {message}")

    errors = sum(1 for level, *_ in problems if level == "error")
    warnings = len(problems) - errors
    print(f"\n{len(targets)} file · {errors} lỗi · {warnings} cảnh báo")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
